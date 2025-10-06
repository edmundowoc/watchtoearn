import { Router } from 'express';
import { adminKeyMiddleware } from '../utils/auth';
import { prisma } from '../index';
import { sendMail } from '../utils/mailer';
import fs from 'fs';
import path from 'path';
import { env } from '../utils/env';
import { createPayout } from '../utils/paypal';

export const adminRouter = Router();

// Lista wypłat pending
adminRouter.get('/payouts', adminKeyMiddleware, async (_req, res) => {
  const list = await prisma.payoutRequest.findMany({
    orderBy: { createdAt: 'desc' },
    include: { user: true }
  });
  res.json(list);
});

// Zatwierdzanie (może być klikane z maila GET/POST; tu użyjemy POST i obsłużymy GET redirect)
adminRouter.get('/approve-payout', async (req, res) => {
  const id = String(req.query.id || '');
  const key = String(req.headers["x-api-key"] || '');
  if (key !== env.ADMIN_API_KEY) return res.status(403).send("Brak uprawnień");
  const pr = await prisma.payoutRequest.findUnique({ where: { id }, include: { user: true } });
  if (!pr) return res.status(404).send("Nie znaleziono");
  if (pr.status !== 'pending') return res.send("Już przetworzono");

  // Odejmij punkty
  await prisma.user.update({ where: { id: pr.userId }, data: { points: { decrement: pr.points } } });
  await prisma.pointLedger.create({ data: { userId: pr.userId, amount: -pr.points, type: 'payout', meta: `payout:${pr.id}` } });

  // Realizacja PayPal (opcjonalna)
  try {
    const payoutRes = await createPayout(pr.paypalEmail, pr.usdAmount, `Wypłata ${pr.id}`);
    await prisma.payoutRequest.update({ where: { id }, data: { status: 'completed' } });
  } catch (e) {
    await prisma.payoutRequest.update({ where: { id }, data: { status: 'approved' } });
  }

  // E-mail do użytkownika
  const template = fs.readFileSync(path.join(__dirname, '../templates/payout_completed_user.html'), 'utf-8');
  const html = template.replace('{{usd}}', String(pr.usdAmount));
  await sendMail(pr.user.email, 'Twoja wypłata WatchToEarn', html);

  res.send("Zatwierdzono wypłatę.");
});

adminRouter.post('/approve-payout', adminKeyMiddleware, async (req, res) => {
  const { id } = req.body as { id: string };
  const pr = await prisma.payoutRequest.findUnique({ where: { id }, include: { user: true } });
  if (!pr) return res.status(404).json({ error: 'Nie znaleziono' });
  if (pr.status !== 'pending') return res.status(400).json({ error: 'Już przetworzono' });

  await prisma.user.update({ where: { id: pr.userId }, data: { points: { decrement: pr.points } } });
  await prisma.pointLedger.create({ data: { userId: pr.userId, amount: -pr.points, type: 'payout', meta: `payout:${pr.id}` } });

  try {
    await createPayout(pr.paypalEmail, pr.usdAmount, `Wypłata ${pr.id}`);
    await prisma.payoutRequest.update({ where: { id }, data: { status: 'completed' } });
  } catch {
    await prisma.payoutRequest.update({ where: { id }, data: { status: 'approved' } });
  }
  res.json({ ok: true });
});

adminRouter.get('/reject-payout', async (req, res) => {
  const id = String(req.query.id || '');
  const key = String(req.headers["x-api-key"] || '');
  if (key !== env.ADMIN_API_KEY) return res.status(403).send("Brak uprawnień");
  const pr = await prisma.payoutRequest.findUnique({ where: { id } });
  if (!pr) return res.status(404).send("Nie znaleziono");
  if (pr.status !== 'pending') return res.send("Już przetworzono");
  await prisma.payoutRequest.update({ where: { id }, data: { status: 'rejected' } });
  res.send("Odrzucono wypłatę.");
});

adminRouter.post('/reject-payout', adminKeyMiddleware, async (req, res) => {
  const { id } = req.body as { id: string };
  const pr = await prisma.payoutRequest.findUnique({ where: { id } });
  if (!pr) return res.status(404).json({ error: 'Nie znaleziono' });
  if (pr.status !== 'pending') return res.status(400).json({ error: 'Już przetworzono' });
  await prisma.payoutRequest.update({ where: { id }, data: { status: 'rejected' } });
  res.json({ ok: true });
});
