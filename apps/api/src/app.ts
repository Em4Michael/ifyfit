import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { env } from './config/env';
import { notFound } from './lib/errors';
import { readUser, requireAdmin } from './middleware/auth';
import { errorHandler, limiter, sameOrigin } from './middleware/security';
import { analyticsRouter } from './modules/analytics';
import { authRouter } from './modules/auth';
import { adminCatalogRouter, catalogRouter } from './modules/catalog';
import { adminEngagementRouter, engagementRouter } from './modules/engagement';
import { adminBlogRouter, blogRouter } from './modules/blog';
import { adminOrdersRouter, ordersRouter } from './modules/orders';
import { adminSettingsRouter, settingsRouter } from './modules/settings';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(helmet());
  app.get('/health', (_req, res) => {
    res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({ ok: mongoose.connection.readyState === 1 });
  });
  app.use(express.json({ limit: '100kb' }), cookieParser(), sameOrigin, readUser);

  app.use('/api/auth', authRouter);
  app.use('/api/admin', limiter(1000), requireAdmin, adminCatalogRouter, adminOrdersRouter, adminEngagementRouter, adminSettingsRouter, analyticsRouter, adminBlogRouter);
  app.use('/api', catalogRouter, ordersRouter, engagementRouter, settingsRouter, blogRouter);

  app.use((_req, _res, next) => next(notFound('Page')));
  app.use(errorHandler);
  return app;
}
