import type { ErrorRequestHandler, RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env';
import { AppError } from '../lib/errors';

/** CSRF defence alongside SameSite cookies: state changes must come from our own site. */
export const sameOrigin: RequestHandler = (req, _res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  next(req.get('origin') === new URL(env.WEB_ORIGIN).origin ? undefined : new AppError(403, 'Request origin not allowed'));
};

export const limiter = (limit: number, minutes = 15) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    message: { message: 'Too many attempts. Please wait a few minutes and try again.' },
  });

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({ message: error.message, fields: error.fields });
  } else if (error?.code === 11000) {
    res.status(409).json({ message: 'That record already exists' });
  } else if (error?.type === 'entity.parse.failed' || error?.type === 'entity.too.large') {
    res.status(error.status).json({ message: 'Invalid request body' });
  } else {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong on our side' });
  }
};
