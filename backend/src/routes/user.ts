import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authMiddleware } from '../utils/auth';
import { prisma } from '../index';
import { env } from '../utils/env';
import { sendMail } from '../utils/mailer';
import fs from 'fs';
import path from 'path';

export const userRouter = Router();

// Ograniczanie częstotliwości zgłoszeń obejrzenia reklamy (anty-spam)
const watchLimiter = rateLimit({
  windowMs: 30 * 1000, // 30 sekund
  max: 3,
  standardHeaders: true,
  legacyHeaders: false
});

// 1) Obejrzenie reklamy => +1 punkt (+20% dla referrera w okresie 6 mies.)
userRouter.post('/watch-ad', authMiddleware, watchLimiter, async (req, res) => {
  const userId = (req as any).user.id as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ error: 'Nie znaleziono użytkownika' });

  // Zapis zdarzenia
  await prisma.adWatch.create({ data: { userId } });
  await prisma.pointLedger.create({ data: { userId, amount: 1, type: 'watch' } });
  await prisma.user.update({ where: { id: userId }, data: { points: { increment: 1 } } });

  // Bonus dla referrera: 20% z punktów (zaokrąglamy w dół) przez 6 miesięcy
  if (user.referredById && user.referralStartedAt) {
    const sixMonths = new Date(user.referralStartedAt);
    sixMonths.setMonth(sixMonths.getMonth() + 6);
    if (new Date() <= sixMonths) {
      const bonus = Math.floor(1 * 0.2);
      if (bonus > 0) {
        await prisma.pointLedger.create({
          data: { userId: user.referredById, amount: bonus, type: 'referral_bonus', meta: `20% od ${user.email}` }
        });
        await prisma.user.update({ where: { id: user.referredById }, data: { points: { increment: bonus } } });
      }
    }
  }

  res.json({ ok: true, added: 1 });
});

// 2) Status punktów
userRouter.get('/me/points', authMiddleware, async (req, res) => {
  const userId = (req as any).user.id as string;
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { ledger: true } });
  if (!user) return res.status(404).json({ error: 'Nie znaleziono użytkownika' });
  const codes = await prisma.redemption.findMany({ where: { userId } });
  res.json({
    points: user.points,
    referralCode: user.referralCode,
    redeemed: codes.map(c => c.codeKey),
    ledger: user.ledger.slice(-50) // ostatnie 50 wpisów
  });
});

// 3) Żądanie wypłaty (2000 pkt = 10 USD)
userRouter.post('/request-payout', authMiddleware, async (req, res) => {
  const userId = (req as any).user.id as string;
  const { paypalEmail } = req.body as { paypalEmail: string };
  if (!paypalEmail) return res.status(400).json({ error: 'Podaj adres PayPal' });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ error: 'Nie znaleziono użytkownika' });
  if (user.points < 2000) return res.status(400).json({ error: 'Za mało punktów do wypłaty' });

  const usd = 10.0;
  const pr = await prisma.payoutRequest.create({
    data: { userId, points: 2000, usdAmount: usd, paypalEmail, status: 'pending' }
  });

  // Mail do admina
  const template = fs.readFileSync(path.join(__dirname, '../templates/payout_request_admin.html'), 'utf-8');
  const approveUrl = `${env.API_BASE_URL}/admin/approve-payout?id=${pr.id}`;
  const rejectUrl = `${env.API_BASE_URL}/admin/reject-payout?id=${pr.id}`;
  const html = template
    .replace('{{email}}', user.email)
    .replace('{{points}}', String(pr.points))
    .replace('{{usd}}', String(pr.usdAmount))
    .replace('{{paypalEmail}}', paypalEmail)
    .replace('{{approveUrl}}', approveUrl)
    .replace('{{rejectUrl}}', rejectUrl);
  await sendMail(env.ADMIN_EMAIL, 'Nowa wypłata - WatchToEarn', html);

  res.json({ ok: true, id: pr.id });
});

// 4) Odbiór kodu Roblox (200 pkt)
userRouter.post('/redeem-code', authMiddleware, async (req, res) => {
  const userId = (req as any).user.id as string;
  const { codeKey } = req.body as { codeKey: 'girl'|'boy'|'accessory' };
  if (!['girl','boy','accessory'].includes(codeKey)) return res.status(400).json({ error: 'Nieprawidłowy typ kodu' });

  const existing = await prisma.redemption.findFirst({ where: { userId, codeKey } });
  if (existing) return res.status(400).json({ error: 'Ten kod został już odebrany' });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ error: 'Nie znaleziono użytkownika' });
  if (user.points < 200) return res.status(400).json({ error: 'Za mało punktów' });

  const value = codeKey === 'girl' ? env.ROBUX_CODE_GIRL : codeKey === 'boy' ? env.ROBUX_CODE_BOY : env.ROBUX_CODE_ACCESSORY;

  // Odejmujemy punkty i zapisujemy redemption
  await prisma.user.update({ where: { id: userId }, data: { points: { decrement: 200 } } });
  const red = await prisma.redemption.create({ data: { userId, codeKey, codeValue: value } });
  await prisma.pointLedger.create({ data: { userId, amount: -200, type: 'redeem', meta: `code:${codeKey}` } });

  res.json({ ok: true, code: red.codeValue, codeKey });
});
