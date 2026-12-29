import { PAYMENT_LABELS, canTransition, formatMoney, priceIn, type Order, type OrderInput, type OrderStatus } from '@ifyfit/shared';
import mongoose, { type ClientSession } from 'mongoose';
import { env } from '../config/env';
import { AppError, notFound } from '../lib/errors';
import { sendMail } from '../lib/mailer';
import { orderNumber } from '../lib/util';
import { OrderModel, ProductModel, type OrderDoc } from '../models';
import { getSettings } from './settings';

export const toOrder = (o: OrderDoc): Order => ({
  id: String(o._id),
  number: o.number,
  customer: { name: o.customer!.name, email: o.customer!.email, phone: o.customer!.phone },
  delivery: {
    zoneId: o.delivery!.zoneId,
    zoneName: o.delivery!.zoneName,
    address: o.delivery!.address,
    city: o.delivery!.city,
    postcode: o.delivery!.postcode,
    country: o.delivery!.country,
    note: o.delivery!.note,
  },
  items: o.items.map((i) => ({
    productId: String(i.productId),
    variantId: String(i.variantId),
    name: i.name,
    slug: i.slug,
    size: i.size,
    colour: i.colour,
    image: i.image,
    price: i.price,
    quantity: i.quantity,
  })),
  currency: o.currency,
  subtotal: o.subtotal,
  deliveryFee: o.deliveryFee,
  total: o.total,
  paymentMethod: o.paymentMethod,
  paymentStatus: o.paymentStatus,
  paymentReference: o.paymentReference,
  status: o.status,
  channel: o.channel,
  history: o.history.map((h) => ({ status: h.status, note: h.note, at: h.at.toISOString() })),
  reservedUntil: o.reservedUntil?.toISOString() ?? null,
  createdAt: o.createdAt.toISOString(),
});

/**
 * Creates an order and takes stock in one transaction. Prices and fees always come
 * from the database; anything the client claims about money is ignored.
 */
export async function placeOrder(input: OrderInput, options: { userId?: string; channel: 'web' | 'admin' }) {
  const existing = await OrderModel.findOne({ idempotencyKey: input.idempotencyKey }).lean<OrderDoc>();
  if (existing) return { order: toOrder(existing), created: false };

  const settings = await getSettings();
  const zone = settings.zones.find((z) => z.id === input.delivery.zoneId);
  if (!zone) throw new AppError(400, 'Choose a delivery area', { 'delivery.zoneId': 'Choose a delivery area' });

  const { currency } = zone;
  if (options.channel === 'web' && !settings.methods[currency].includes(input.paymentMethod)) {
    throw new AppError(400, 'That payment method is not available for your area', { paymentMethod: 'Choose another method' });
  }

  const order = await mongoose.connection.transaction(async (session: ClientSession) => {
    const items = [];
    for (const line of input.items) {
      const product = await ProductModel.findOneAndUpdate(
        {
          _id: line.productId,
          status: 'active',
          variants: { $elemMatch: { _id: line.variantId, stock: { $gte: line.quantity } } },
        },
        { $inc: { 'variants.$.stock': -line.quantity, soldCount: line.quantity } },
        { session, returnDocument: 'after' },
      );
      if (!product) {
        const current = await ProductModel.findById(line.productId).session(session);
        throw new AppError(409, `${current?.name ?? 'An item'} no longer has enough stock. Please update your bag.`);
      }
      const variant = product.variants.find((v) => String(v._id) === line.variantId)!;
      items.push({
        productId: product._id,
        variantId: variant._id,
        name: product.name,
        slug: product.slug,
        size: variant.size,
        colour: variant.colour,
        image: product.images[0] ?? '',
        price: priceIn({ gbp: product.price!.gbp, ngn: product.price!.ngn }, currency),
        quantity: line.quantity,
      });
    }

    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const holds = options.channel === 'web' && input.paymentMethod !== 'cash_on_delivery';
    const [created] = await OrderModel.create(
      [
        {
          number: orderNumber(),
          idempotencyKey: input.idempotencyKey,
          userId: options.userId,
          customer: input.customer,
          delivery: { ...input.delivery, zoneName: zone.name },
          items,
          currency,
          subtotal,
          deliveryFee: zone.fee,
          total: subtotal + zone.fee,
          paymentMethod: input.paymentMethod,
          channel: options.channel,
          history: [{ status: 'pending', note: options.channel === 'admin' ? 'Placed by the shop' : 'Order received' }],
          reservedUntil: holds ? new Date(Date.now() + settings.reservationHours * 3_600_000) : null,
        },
      ],
      { session },
    );
    return toOrder(created!.toObject() as unknown as OrderDoc);
  });

  notifyPlaced(order);
  return { order, created: true };
}

async function restock(items: OrderDoc['items'], session: ClientSession) {
  for (const item of items) {
    await ProductModel.updateOne(
      { _id: item.productId, 'variants._id': item.variantId },
      { $inc: { 'variants.$.stock': item.quantity, soldCount: -item.quantity } },
      { session },
    );
  }
}

/** The single path for every status change, so stock and payment stay consistent. */
export async function changeStatus(orderId: string, to: OrderStatus, note = ''): Promise<Order> {
  const order = await mongoose.connection.transaction(async (session) => {
    const doc = await OrderModel.findById(orderId).session(session);
    if (!doc) throw notFound('Order');
    if (!canTransition(doc.status, to)) throw new AppError(409, `An order that is ${doc.status} cannot move to ${to}`);

    const isCod = doc.paymentMethod === 'cash_on_delivery';
    const markPaid = (to === 'confirmed' && !isCod) || (to === 'delivered' && isCod);
    if (markPaid) {
      doc.paymentStatus = 'paid';
      doc.paidAt = new Date();
    }
    if (to === 'cancelled') {
      await restock(doc.items as unknown as OrderDoc['items'], session);
      if (doc.paymentStatus === 'paid') doc.paymentStatus = 'refunded';
    }
    doc.status = to;
    doc.reservedUntil = null;
    doc.history.push({ status: to, note });
    await doc.save({ session });
    return toOrder(doc.toObject() as unknown as OrderDoc);
  });

  sendMail(
    order.customer.email,
    `Order ${order.number}: ${to}`,
    `Hello ${order.customer.name},\n\nYour order ${order.number} is now ${to}.${note ? `\n\n${note}` : ''}\n\nTrack it at ${env.WEB_ORIGIN}/track`,
  );
  return order;
}

/** Releases stock held by unpaid orders. Orders reported as paid wait for the admin. */
export async function releaseExpiredOrders(now = new Date()) {
  const expired = await OrderModel.find({ status: 'pending', paymentStatus: 'unpaid', reservedUntil: { $ne: null, $lt: now } })
    .select('_id')
    .limit(100)
    .lean();
  for (const { _id } of expired) {
    await changeStatus(String(_id), 'cancelled', 'Reservation expired before payment').catch((error: unknown) => {
      console.error(`Could not release order ${_id}:`, error);
    });
  }
  return expired.length;
}

function notifyPlaced(order: Order) {
  const money = (n: number) => formatMoney(n, order.currency);
  const lines = order.items.map((i) => `${i.quantity} x ${i.name} (${i.size}, ${i.colour})  ${money(i.price * i.quantity)}`);
  const summary = [...lines, `Delivery: ${money(order.deliveryFee)}`, `Total: ${money(order.total)}`, `Payment: ${PAYMENT_LABELS[order.paymentMethod].title}`].join('\n');
  sendMail(order.customer.email, `We received order ${order.number}`, `Hello ${order.customer.name},\n\n${summary}\n\nTrack it at ${env.WEB_ORIGIN}/track`);
  sendMail(env.SHOP_EMAIL, `New order ${order.number}`, `${order.customer.name}, ${order.customer.phone}\n\n${summary}`, order.customer.email);
}
