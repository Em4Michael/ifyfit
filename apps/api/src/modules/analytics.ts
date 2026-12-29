import { CURRENCIES, type Analytics, type OrderStatus } from '@ifyfit/shared';
import { Router } from 'express';
import { z } from 'zod';
import { parse } from '../lib/util';
import { MessageModel, OrderModel, PageStatModel, ProductModel } from '../models';

export const analyticsRouter = Router();

// The shop spans several countries, so days are counted in UTC.
const TIMEZONE = 'UTC';
const DAY = 86_400_000;
const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(d);

/** Revenue counts money actually received, one currency at a time: GBP and NGN are never added together. */
analyticsRouter.get('/analytics', async (req, res) => {
  const { days, currency } = parse(
    z.object({ days: z.coerce.number().int().min(7).max(365).default(30), currency: z.enum(CURRENCIES).default('GBP') }),
    req.query,
  );
  const startOfToday = new Date(`${dayKey(new Date())}T00:00:00Z`).getTime();
  const since = new Date(startOfToday - (days - 1) * DAY);
  const before = new Date(since.getTime() - days * DAY);
  const paid = (from: Date, to?: Date) => ({ currency, paymentStatus: 'paid' as const, paidAt: { $gte: from, ...(to && { $lt: to }) } });

  const [daily, previous, ordersNow, webOrders, ordersBefore, byStatus, topProducts, visits, topPages, mostViewed, messages, awaiting, lowStock, clicks] =
    await Promise.all([
      OrderModel.aggregate<{ _id: string; revenue: number; orders: number }>([
        { $match: paid(since) },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt', timezone: TIMEZONE } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      ]),
      OrderModel.aggregate<{ total: number }>([{ $match: paid(before, since) }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      OrderModel.countDocuments({ createdAt: { $gte: since }, status: { $ne: 'cancelled' } }),
      OrderModel.countDocuments({ createdAt: { $gte: since }, status: { $ne: 'cancelled' }, channel: 'web' }),
      OrderModel.countDocuments({ createdAt: { $gte: before, $lt: since }, status: { $ne: 'cancelled' } }),
      OrderModel.aggregate<{ _id: OrderStatus; count: number }>([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      OrderModel.aggregate<{ _id: string; quantity: number; revenue: number }>([
        { $match: paid(since) },
        { $unwind: '$items' },
        { $group: { _id: '$items.name', quantity: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { revenue: -1 } },
        { $limit: 5 },
      ]),
      PageStatModel.aggregate<{ views: number }>([{ $match: { path: '*visit', date: { $gte: dayKey(since) } } }, { $group: { _id: null, views: { $sum: '$views' } } }]),
      PageStatModel.aggregate<{ _id: string; views: number }>([
        { $match: { path: { $regex: '^/(?!out/)' }, date: { $gte: dayKey(since) } } },
        { $group: { _id: '$path', views: { $sum: '$views' } } },
        { $sort: { views: -1 } },
        { $limit: 6 },
      ]),
      ProductModel.find({ views: { $gt: 0 } }).sort({ views: -1 }).limit(5).select('name views').lean(),
      MessageModel.countDocuments({ createdAt: { $gte: since } }),
      OrderModel.countDocuments({ status: 'pending' }),
      ProductModel.aggregate<{ _id: unknown; name: string; variants: { size: string; colour: string; stock: number } }>([
        { $match: { status: 'active' } },
        { $unwind: '$variants' },
        { $match: { 'variants.stock': { $lte: 3 } } },
        { $sort: { 'variants.stock': 1 } },
        { $limit: 6 },
      ]),
      PageStatModel.aggregate<{ _id: string; views: number }>([
        { $match: { path: { $regex: '^/out/' }, date: { $gte: dayKey(since) } } },
        { $group: { _id: '$path', views: { $sum: '$views' } } },
        { $sort: { views: -1 } },
      ]),
    ]);

  const byDay = new Map(daily.map((d) => [d._id, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const date = dayKey(new Date(since.getTime() + i * DAY));
    return { date, revenue: byDay.get(date)?.revenue ?? 0, orders: byDay.get(date)?.orders ?? 0 };
  });
  const revenue = series.reduce((s, d) => s + d.revenue, 0);
  const paidOrders = series.reduce((s, d) => s + d.orders, 0);
  const visitCount = visits[0]?.views ?? 0;

  const body: Analytics = {
    days,
    currency,
    revenue,
    previousRevenue: previous[0]?.total ?? 0,
    orders: ordersNow,
    previousOrders: ordersBefore,
    averageOrder: paidOrders ? Math.round(revenue / paidOrders) : 0,
    visits: visitCount,
    conversionRate: visitCount ? Math.min(1, webOrders / visitCount) : null,
    messages,
    awaitingAction: awaiting,
    series,
    byStatus: byStatus.map((s) => ({ status: s._id, count: s.count })),
    topProducts: topProducts.map((p) => ({ name: p._id, quantity: p.quantity, revenue: p.revenue })),
    mostViewed: mostViewed.map((p) => ({ name: p.name, views: p.views })),
    topPages: topPages.map((p) => ({ path: p._id, views: p.views })),
    linkClicks: clicks.map((c) => ({ name: c._id.replace('/out/', ''), clicks: c.views })),
    lowStock: lowStock.map((p) => ({ id: String(p._id), name: p.name, size: p.variants.size, colour: p.variants.colour, stock: p.variants.stock })),
  };
  res.json(body);
});
