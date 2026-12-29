import { createHash, randomBytes, randomInt } from 'node:crypto';
import type { z } from 'zod';
import { AppError, notFound } from './errors';

export function parse<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[issue.path.join('.')] ??= issue.message;
  throw new AppError(400, result.error.issues[0]?.message ?? 'Invalid request', fields);
}

export function assertId(id: unknown, what: string): string {
  if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) throw notFound(what);
  return id;
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
export const randomToken = () => randomBytes(32).toString('base64url');

const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const orderNumber = () => `IF-${Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')}`;

/** Compare the last ten digits so 0912... and +234 912... match. */
export const samePhone = (a: string, b: string) => a.replace(/\D/g, '').slice(-10) === b.replace(/\D/g, '').slice(-10);
