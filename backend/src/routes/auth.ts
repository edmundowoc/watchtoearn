import { Router } from 'express';
import { prisma } from '../index';
import bcrypt from 'bcryptjs';
import { signToken } from '../utils/auth';

export const authRouter = Router();

// Prosty endpoint auth: rejestracja/logowanie przez email+hasło (dla demo)
authRouter.post('/auth', async (req, res) => {
  const { email, password, referralCode } = req.body as { email: string, password?: string, referralCode?: string };
  if (!email) return res.status(400).json({ error: 'Podaj email' });
  const pass = password || 'nopass';

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Ustalenie referrera jeśli jest referralCode
    let referredById: string | undefined = undefined;
    if (referralCode) {
      const ref = await prisma.user.findUnique({ where: { referralCode } });
      if (ref) referredById = ref.id;
    }
    user = await prisma.user.create({
      data: {
        email,
        passwordHash: await bcrypt.hash(pass, 10),
        points: 0,
        referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
        referredById,
        referralStartedAt: referredById ? new Date() : null
      }
    });
    // +50 pkt dla zapraszającego
    if (referredById) {
      await prisma.pointLedger.create({
        data: { userId: referredById, amount: 50, type: 'invite_bonus', meta: `Za zaproszenie: ${email}` }
      });
      await prisma.user.update({ where: { id: referredById }, data: { points: { increment: 50 } } });
    }
  } else if (user.passwordHash && !(await bcrypt.compare(pass, user.passwordHash))) {
    return res.status(401).json({ error: 'Zły email lub hasło' });
  }

  const token = signToken({ id: user.id, email: user.email });
  res.json({ token, user: { id: user.id, email: user.email, referralCode: user.referralCode, points: user.points } });
});
