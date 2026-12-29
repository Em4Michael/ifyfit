import { ORDER_STATUSES, orderLookupSchema, orderSchema, paymentReportSchema, statusUpdateSchema } from '@ifyfit/shared';
import { Router, type Request } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { AppError, notFound } from '../lib/errors';
import { assertId, escapeRegex, parse, samePhone } from '../lib/util';
import { requireUser } from '../middleware/auth';
import { limiter } from '../middleware/security';
import { OrderModel, type OrderDoc } from '../models';
import { changeStatus, placeOrder, toOrder } from './order.service';

export const ordersRouter = Router();
export const adminOrdersRouter = Router();

/** Lets a guest reopen their own order without an account. */
const trackingToken = (number: string) => jwt.sign({ sub: number }, env.JWT_SECRET, { expiresIn: '30d', audience: 'order' });

async function findOwnOrder(req: Request, number: string) {
  const order = await OrderModel.findOne({ number });
  if (!order) throw notFound('Order');
  if (req.user && (req.user.role === 'admin' || String(order.userId) === req.user.id)) return order;
  try {
    const payload = jwt.verify(req.get('x-order-token') ?? '', env.JWT_SECRET, { audience: 'order' }) as jwt.JwtPayload;
    if (payload.sub === number) return order;
  } catch {
    // Fall through to the same response as a missing order.
  }
  throw notFound('Order');
}
const view = (doc: { toObject(): unknown }) => toOrder(doc.toObject() as OrderDoc);

ordersRouter.post('/orders', limiter(20), async (req, res) => {
  const input = parse(orderSchema, req.body);
  const { order, created } = await placeOrder(input, { userId: req.user?.id, channel: 'web' });
  res.status(created ? 201 : 200).json({ order, token: trackingToken(order.number) });
});

ordersRouter.post('/orders/lookup', limiter(20), async (req, res) => {
  const { number, phone } = parse(orderLookupSchema, req.body);
  const order = await OrderModel.findOne({ number: number.toUpperCase() });
  if (!order || !samePhone(order.customer!.phone, phone)) throw new AppError(404, 'No order matches that number and phone');
  res.json({ order: view(order), token: trackingToken(order.number) });
});

ordersRouter.get('/orders/mine', requireUser, async (req, res) => {
  const orders = await OrderModel.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(50);
  res.json(orders.map(view));
});

ordersRouter.get('/orders/:number', async (req, res) => {
  res.json(view(await findOwnOrder(req, String(req.params.number))));
});

ordersRouter.post('/orders/:number/payment-report', limiter(10), async (req, res) => {
  const { reference } = parse(paymentReportSchema, req.body);
  const order = await findOwnOrder(req, String(req.params.number));
  if (order.status !== 'pending' || order.paymentStatus === 'paid') throw new AppError(409, 'This order is not awaiting payment');
  order.paymentStatus = 'reported';
  order.paymentReference = reference;
  await order.save();
  res.json(view(order));
});

/* ---------- Admin ---------- */

const adminQuery = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  q: z.string().trim().max(60).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

adminOrdersRouter.get('/orders', async (req, res) => {
  const { status, q, page } = parse(adminQuery, req.query);
  const rx = q ? new RegExp(escapeRegex(q), 'i') : null;
  const filter = {
    ...(status && { status }),
    ...(rx && { $or: [{ number: rx }, { 'customer.name': rx }, { 'customer.phone': rx }] }),
  };
  const [docs, total] = await Promise.all([
    OrderModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20),
    OrderModel.countDocuments(filter),
  ]);
  res.json({ items: docs.map(view), total, page, pages: Math.max(1, Math.ceil(total / 20)) });
});

adminOrdersRouter.get('/orders/:id', async (req, res) => {
  const order = await OrderModel.findById(assertId(req.params.id, 'Order'));
  if (!order) throw notFound('Order');
  res.json(view(order));
});

adminOrdersRouter.post('/orders', async (req, res) => {
  const { order } = await placeOrder(parse(orderSchema, req.body), { channel: 'admin' });
  res.status(201).json(order);
});

adminOrdersRouter.patch('/orders/:id/status', async (req, res) => {
  const { status, note } = parse(statusUpdateSchema, req.body);
  res.json(await changeStatus(assertId(req.params.id, 'Order'), status, note));
});
