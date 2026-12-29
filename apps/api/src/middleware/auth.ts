import type { RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../lib/errors';
import { UserModel } from '../models';

export interface AuthUser { id: string; role: 'customer' | 'admin' }

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request { user?: AuthUser }
  }
}

const cookieBase = { httpOnly: true, sameSite: 'lax' as const, secure: env.NODE_ENV === 'production' };

export function setSessionCookies(res: Response, user: AuthUser, refreshToken: string) {
  const access = jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: '15m', audience: 'access' });
  res.cookie('access', access, { ...cookieBase, path: '/', maxAge: 15 * 60_000 });
  res.cookie('refresh', refreshToken, { ...cookieBase, path: '/api/auth', maxAge: 30 * 86_400_000 });
}

export function clearSessionCookies(res: Response) {
  res.clearCookie('access', { ...cookieBase, path: '/' });
  res.clearCookie('refresh', { ...cookieBase, path: '/api/auth' });
}

export const readUser: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.access as string | undefined;
  if (token) {
    try {
      const payload = jwt.verify(token, env.JWT_SECRET, { audience: 'access' }) as jwt.JwtPayload;
      req.user = { id: String(payload.sub), role: payload.role };
    } catch {
      // An expired token is treated as signed out; the client refreshes and retries.
    }
  }
  next();
};

export const requireUser: RequestHandler = (req, _res, next) =>
  next(req.user ? undefined : new AppError(401, 'Please sign in'));

/** Re-reads the role so a demoted admin loses access immediately. */
export const requireAdmin: RequestHandler = async (req, _res, next) => {
  if (!req.user) return next(new AppError(401, 'Please sign in'));
  const user = await UserModel.findById(req.user.id).select('role').lean();
  next(user?.role === 'admin' ? undefined : new AppError(403, 'Admin access only'));
};
