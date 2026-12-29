import { loginSchema, registerSchema, type User } from '@ifyfit/shared';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { Router, type Response } from 'express';
import { AppError } from '../lib/errors';
import { parse, randomToken, sha256 } from '../lib/util';
import { clearSessionCookies, setSessionCookies } from '../middleware/auth';
import { limiter } from '../middleware/security';
import { SessionModel, UserModel } from '../models';

export const authRouter = Router();

interface UserRecord { _id: unknown; name: string; email: string; phone: string; role: 'customer' | 'admin' }
const toUser = (u: UserRecord): User => ({ id: String(u._id), name: u.name, email: u.email, phone: u.phone, role: u.role });

/** Compared against when no account exists, so response time does not reveal which emails are registered. */
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

async function startSession(res: Response, user: User, family: string = randomUUID()) {
  const token = randomToken();
  await SessionModel.create({ userId: user.id, tokenHash: sha256(token), family, expiresAt: new Date(Date.now() + 30 * 86_400_000) });
  setSessionCookies(res, user, token);
}

authRouter.post('/register', limiter(10, 60), async (req, res) => {
  const { password, ...data } = parse(registerSchema, req.body);
  if (await UserModel.exists({ email: data.email })) {
    throw new AppError(409, 'An account with this email already exists', { email: 'Already registered' });
  }
  const created = await UserModel.create({ ...data, passwordHash: await bcrypt.hash(password, 12) });
  const user = toUser(created);
  await startSession(res, user);
  res.status(201).json(user);
});

authRouter.post('/login', limiter(10), async (req, res) => {
  const { email, password } = parse(loginSchema, req.body);
  const found = await UserModel.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, found?.passwordHash ?? DUMMY_HASH);
  if (!found || !ok) throw new AppError(401, 'Email or password is incorrect');
  const user = toUser(found);
  await startSession(res, user);
  res.json(user);
});

authRouter.post('/refresh', limiter(120), async (req, res) => {
  const token = req.cookies?.refresh as string | undefined;
  if (!token) throw new AppError(401, 'Please sign in');
  const session = await SessionModel.findOne({ tokenHash: sha256(token) });
  if (!session || session.expiresAt < new Date()) {
    clearSessionCookies(res);
    throw new AppError(401, 'Please sign in');
  }
  // A token replayed well after rotation suggests theft: end every session in the family.
  if (session.usedAt && Date.now() - session.usedAt.getTime() > 30_000) {
    await SessionModel.deleteMany({ family: session.family });
    clearSessionCookies(res);
    throw new AppError(401, 'Please sign in');
  }
  const found = await UserModel.findById(session.userId);
  if (!found) throw new AppError(401, 'Please sign in');
  session.usedAt ??= new Date();
  await session.save();
  const user = toUser(found);
  await startSession(res, user, session.family);
  res.json(user);
});

authRouter.post('/logout', async (req, res) => {
  const token = req.cookies?.refresh as string | undefined;
  if (token) {
    const session = await SessionModel.findOne({ tokenHash: sha256(token) });
    if (session) await SessionModel.deleteMany({ family: session.family });
  }
  clearSessionCookies(res);
  res.status(204).end();
});

authRouter.get('/me', async (req, res) => {
  // Guests get a quiet null; only someone holding a session is asked to refresh.
  if (!req.user) {
    if (req.cookies?.refresh) throw new AppError(401, 'Please sign in');
    res.json(null);
    return;
  }
  const found = await UserModel.findById(req.user!.id);
  if (!found) throw new AppError(401, 'Please sign in');
  res.json(toUser(found));
});
