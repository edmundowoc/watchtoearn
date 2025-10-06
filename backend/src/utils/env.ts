// Ładowanie env
import 'dotenv/config';

export const env = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 4000,
  API_BASE_URL: process.env.API_BASE_URL || "http://localhost:4000",
  CLIENT_BASE_URL: process.env.CLIENT_BASE_URL || "http://localhost:5173",
  DATABASE_URL: process.env.DATABASE_URL!,
  JWT_SECRET: process.env.JWT_SECRET || "dev-secret",
  ADMIN_API_KEY: process.env.ADMIN_API_KEY || "dev-admin-key",
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  EMAIL_FROM: process.env.EMAIL_FROM || "WatchToEarn <noreply@example.com>",
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || "admin@example.com",
  PAYPAL_MODE: process.env.PAYPAL_MODE || "sandbox",
  PAYPAL_CLIENT_ID: process.env.PAYPAL_CLIENT_ID || "PAYPAL-CLIENT-ID-HERE",
  PAYPAL_CLIENT_SECRET: process.env.PAYPAL_CLIENT_SECRET || "PAYPAL-CLIENT-SECRET-HERE",
  ROBUX_CODE_GIRL: process.env.ROBUX_CODE_GIRL || "FREENGNGON",
  ROBUX_CODE_BOY: process.env.ROBUX_CODE_BOY || "FREENGNBOI",
  ROBUX_CODE_ACCESSORY: process.env.ROBUX_CODE_ACCESSORY || "PARTICLEWIZARD",
};
