import { contactSchema, reviewSchema, trackSchema, type ContactMessage, type Review } from '@ifyfit/shared';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { AppError, notFound } from '../lib/errors';
import { sendMail } from '../lib/mailer';
import { assertId, parse, samePhone } from '../lib/util';
import { limiter } from '../middleware/security';
import { MessageModel, OrderModel, PageStatModel, ProductModel, ReviewModel } from '../models';

export const engagementRouter = Router();
export const adminEngagementRouter = Router();

interface ReviewRecord { _id: unknown; name: string; rating: number; body: string; status: Review['status']; createdAt: Date; productId?: unknown }
const toReview = (r: ReviewRecord): Review => ({
  id: String(r._id),
  name: r.name,
  rating: r.rating,
  body: r.body,
  status: r.status,
  createdAt: r.createdAt.toISOString(),
  productName: (r.productId as { name?: string } | undefined)?.name,
});

engagementRouter.get('/products/:id/reviews', async (req, res) => {
  const reviews = await ReviewModel.find({ productId: assertId(req.params.id, 'Product'), status: 'approved' })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json((reviews as unknown as ReviewRecord[]).map(({ productId: _omit, ...r }) => toReview(r)));
});

/** Only buyers with a delivered order can review, and each review waits for approval. */
engagementRouter.post('/reviews', limiter(10, 60), async (req, res) => {
  const data = parse(reviewSchema, req.body);
  const order = await OrderModel.findOne({ number: data.orderNumber.toUpperCase(), status: 'delivered', 'items.productId': data.productId });
  if (!order || !samePhone(order.customer!.phone, data.phone)) {
    throw new AppError(403, 'We can only accept reviews for delivered orders that include this item');
  }
  if (await ReviewModel.exists({ productId: data.productId, orderId: order._id })) {
    throw new AppError(409, 'You have already reviewed this item for that order');
  }
  await ReviewModel.create({
    productId: data.productId,
    orderId: order._id,
    name: order.customer!.name.split(' ')[0],
    rating: data.rating,
    body: data.body,
  });
  res.status(201).json({ message: 'Thank you. Your review will appear once approved.' });
});

engagementRouter.post('/contact', limiter(5, 60), async (req, res) => {
  const { website: _trap, ...data } = parse(contactSchema, req.body);
  await MessageModel.create(data);
  sendMail(env.SHOP_EMAIL, `Enquiry (${data.topic}) from ${data.name}`, `${data.message}\n\n${data.email} ${data.phone}`, data.email);
  res.status(201).json({ message: 'Message sent' });
});

/** First-party, cookie-free counters. No personal data is stored. */
engagementRouter.post('/track', limiter(300), async (req, res) => {
  const { path, newVisit } = parse(trackSchema, req.body);
  const date = new Date().toISOString().slice(0, 10);
  const bump = (p: string) => PageStatModel.updateOne({ date, path: p }, { $inc: { views: 1 } }, { upsert: true });
  const slug = /^\/shop\/([\w-]+)$/.exec(path)?.[1];
  await Promise.all([bump(path), newVisit && bump('*visit'), slug && ProductModel.updateOne({ slug }, { $inc: { views: 1 } })]);
  res.status(204).end();
});

/* ---------- Admin ---------- */

async function refreshRating(productId: unknown) {
  const [stats] = await ReviewModel.aggregate<{ average: number; count: number }>([
    { $match: { productId, status: 'approved' } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await ProductModel.updateOne(
    { _id: productId },
    { ratingAverage: Math.round((stats?.average ?? 0) * 10) / 10, ratingCount: stats?.count ?? 0 },
  );
}

adminEngagementRouter.get('/reviews', async (_req, res) => {
  const reviews = await ReviewModel.find().sort({ status: 1, createdAt: -1 }).limit(100).populate('productId', 'name').lean();
  res.json((reviews as unknown as ReviewRecord[]).map(toReview));
});

adminEngagementRouter.patch('/reviews/:id', async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(['approved', 'rejected']) }), req.body);
  const review = await ReviewModel.findByIdAndUpdate(assertId(req.params.id, 'Review'), { status });
  if (!review) throw notFound('Review');
  await refreshRating(review.productId);
  res.status(204).end();
});

adminEngagementRouter.get('/messages', async (_req, res) => {
  const messages = await MessageModel.find().sort({ createdAt: -1 }).limit(100);
  res.json(
    messages.map((m): ContactMessage => ({
      id: String(m._id), topic: m.topic, name: m.name, email: m.email, phone: m.phone, message: m.message, read: m.read, createdAt: m.createdAt.toISOString(),
    })),
  );
});

adminEngagementRouter.patch('/messages/:id/read', async (req, res) => {
  await MessageModel.updateOne({ _id: assertId(req.params.id, 'Message') }, { read: true });
  res.status(204).end();
});
