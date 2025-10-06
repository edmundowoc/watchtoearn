// Prosta konfiguracja Nodemailer
import nodemailer from 'nodemailer';
import { env } from './env';

export const mailer = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465, // true dla 465
  auth: env.SMTP_USER && env.SMTP_PASS ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
});

export async function sendMail(to: string, subject: string, html: string) {
  if (!env.SMTP_HOST) {
    console.warn("SMTP nie skonfigurowane — email nie został wysłany. (to: %s, subject: %s)", to, subject);
    return;
  }
  await mailer.sendMail({ from: env.EMAIL_FROM, to, subject, html });
}
