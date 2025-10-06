import jwt from 'jsonwebtoken';
import { JwtUser } from '../types';
import { env } from './env';
import { Request, Response, NextFunction } from 'express';

export function signToken(user: JwtUser) {
  return jwt.sign(user, env.JWT_SECRET, { expiresIn: '7d' });
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization;
  if (!h) return res.status(401).json({ error: 'Brak nagłówka Authorization' });
  const token = h.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtUser;
    (req as any).user = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Nieprawidłowy token' });
  }
}

export function adminKeyMiddleware(req: Request, res: Response, next: NextFunction) {
  const key = req.headers["x-api-key"];
  if (key !== env.ADMIN_API_KEY) return res.status(403).json({ error: "Brak uprawnień (x-api-key)" });
  next();
}
