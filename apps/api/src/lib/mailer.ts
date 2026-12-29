import nodemailer from 'nodemailer';
import { env } from '../config/env';

const transport = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

export const mailEnabled = transport !== null;

/** Plain text only, so customer input can never inject markup. A mail failure never fails a request. */
export function sendMail(to: string, subject: string, text: string, replyTo?: string): void {
  if (!transport) return;
  transport
    .sendMail({ from: `IfyFit Wear <${env.SHOP_EMAIL}>`, to, subject, text, replyTo })
    .catch((error: unknown) => console.error('Email failed:', error instanceof Error ? error.message : error));
}