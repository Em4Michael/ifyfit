import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { env } from '../src/config/env';
import { releaseExpiredOrders } from '../src/modules/order.service';
import { CategoryModel, ProductModel, UserModel } from '../src/models';

const app = createApp();
const ORIGIN = 'http://localhost:3000';
const admin = request.agent(app);
let productId = '';
let variantId = '';

const stock = async () => (await ProductModel.findById(productId))!.variants[0]!.stock;
const orderBody = (quantity: number, extra: object = {}) => ({
  customer: { name: 'Ada Obi', email: 'ada@example.com', phone: '0912 281 2437' },
  delivery: { zoneId: 'lagos', address: '1 Test Street', city: 'Surulere', country: 'Nigeria' },
  paymentMethod: 'bank_transfer',
  items: [{ productId, variantId, quantity }],
  idempotencyKey: crypto.randomUUID(),
  ...extra,
});
const post = (url: string, body: object) => request(app).post(url).set('Origin', ORIGIN).send(body);

beforeAll(async () => {
  if (!new URL(env.MONGODB_URI).pathname.endsWith('_test')) throw new Error('Tests need a database ending in _test');
  await mongoose.connect(env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  const category = await CategoryModel.create({ name: 'Perfumes', slug: 'perfumes' });
  const product = await ProductModel.create({
    name: 'Amber', slug: 'amber', summary: 's', description: 'd', categoryId: category._id, price: { gbp: 1500, ngn: 1_000_000 },
    variants: [{ size: 'M', colour: 'Black', stock: 5 }],
  });
  productId = String(product._id);
  variantId = String(product.variants[0]!._id);
  await UserModel.create({ name: 'Admin', email: 'admin@example.com', role: 'admin', passwordHash: await bcrypt.hash('correct-horse-battery', 4) });
  await admin.post('/api/auth/login').set('Origin', ORIGIN).send({ email: 'admin@example.com', password: 'correct-horse-battery' }).expect(200);
});
afterAll(async () => {
  await mongoose.disconnect();
});

describe('currencies and content', () => {
  it('charges GBP for a UK delivery and keeps payment methods per region', async () => {
    const uk = { zoneId: 'uk', address: '2 Test Road', city: 'Chelmsford', country: 'United Kingdom' };
    await post('/api/orders', orderBody(1, { delivery: uk, paymentMethod: 'cash_on_delivery' })).expect(400);
    const { body } = await post('/api/orders', orderBody(1, { delivery: uk })).expect(201);
    expect([body.order.currency, body.order.total]).toEqual(['GBP', 1899]);
    await admin.patch(`/api/admin/orders/${body.order.id}/status`).set('Origin', ORIGIN).send({ status: 'cancelled' }).expect(200);
  });

  it('shows only published articles to the public', async () => {
    const article = { title: 'New tees', excerpt: 'News', body: 'Words', status: 'draft' };
    const { body } = await admin.post('/api/admin/posts').set('Origin', ORIGIN).send(article).expect(201);
    await request(app).get(`/api/posts/${body.slug}`).expect(404);
    await admin.put(`/api/admin/posts/${body.id}`).set('Origin', ORIGIN).send({ ...article, status: 'published' }).expect(200);
    await request(app).get(`/api/posts/${body.slug}`).expect(200);
  });
});

describe('access control', () => {
  it('blocks admin routes without an admin session', async () => {
    await request(app).get('/api/admin/orders').expect(401);
    const customer = request.agent(app);
    await customer.post('/api/auth/register').set('Origin', ORIGIN)
      .send({ name: 'Buyer', email: 'b@example.com', phone: '08012345678', password: 'long-enough-password', role: 'admin' })
      .expect(201);
    await customer.get('/api/admin/orders').expect(403);
  });

  it('rejects state changes from another origin', async () => {
    await request(app).post('/api/orders').set('Origin', 'https://elsewhere.example').send(orderBody(1)).expect(403);
  });
});

describe('orders', () => {
  it('prices on the server, takes stock once and ignores repeat submits', async () => {
    const body = orderBody(2, { total: 1 });
    const first = await post('/api/orders', body).expect(201);
    expect(first.body.order.total).toBe(2_300_000);
    await post('/api/orders', body).expect(200);
    expect(await stock()).toBe(3);

    await request(app).get(`/api/orders/${first.body.order.number}`).expect(404);
    await request(app).get(`/api/orders/${first.body.order.number}`).set('x-order-token', first.body.token).expect(200);
    await post('/api/orders/lookup', { number: first.body.order.number, phone: '+234 912 281 2437' }).expect(200);
  });

  it('never oversells when two buyers race for the last items', async () => {
    const results = await Promise.all([post('/api/orders', orderBody(2)), post('/api/orders', orderBody(2))]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await stock()).toBe(1);
  });

  it('restocks on cancel and enforces the status flow', async () => {
    const { body } = await post('/api/orders', orderBody(1)).expect(201);
    expect(await stock()).toBe(0);
    const url = `/api/admin/orders/${body.order.id}/status`;
    await admin.patch(url).set('Origin', ORIGIN).send({ status: 'delivered' }).expect(409);
    await admin.patch(url).set('Origin', ORIGIN).send({ status: 'cancelled' }).expect(200);
    expect(await stock()).toBe(1);
  });

  it('marks payment on confirmation, reports revenue and allows a verified review', async () => {
    const { body } = await post('/api/orders', orderBody(1)).expect(201);
    const url = `/api/admin/orders/${body.order.id}/status`;
    const review = { productId, orderNumber: body.order.number, phone: '09122812437', rating: 5, body: 'Lovely scent, lasts all day.' };
    await post('/api/reviews', review).expect(403);

    const confirmed = await admin.patch(url).set('Origin', ORIGIN).send({ status: 'confirmed' }).expect(200);
    expect(confirmed.body.paymentStatus).toBe('paid');
    for (const status of ['processing', 'shipped', 'delivered']) await admin.patch(url).set('Origin', ORIGIN).send({ status }).expect(200);

    const stats = await admin.get('/api/admin/analytics?days=30&currency=NGN').expect(200);
    expect(stats.body.revenue).toBe(1_300_000);
    await post('/api/reviews', review).expect(201);
    await post('/api/reviews', review).expect(409);
  });

  it('releases stock when an unpaid reservation expires', async () => {
    await ProductModel.updateOne({ _id: productId }, { $set: { 'variants.0.stock': 2 } });
    await post('/api/orders', orderBody(2, { paymentMethod: 'whatsapp' })).expect(201);
    expect(await releaseExpiredOrders()).toBe(0);
    expect(await releaseExpiredOrders(new Date(Date.now() + 3 * 86_400_000))).toBeGreaterThan(0);
    expect(await stock()).toBeGreaterThanOrEqual(2);
  });
});
