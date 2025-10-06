// Główny serwer Express (TypeScript, polskie komentarze)
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './utils/env';
import { PrismaClient } from '@prisma/client';
import { authRouter } from './routes/auth';
import { userRouter } from './routes/user';
import { adminRouter } from './routes/admin';

const app = express();
app.use(express.json());
app.use(cors({ origin: true }));
app.use(helmet());
app.use(morgan('dev'));

export const prisma = new PrismaClient();

app.get('/', (_req, res) => res.json({ ok: true, name: "WatchToEarn API" }));

app.use('/', authRouter);
app.use('/', userRouter);
app.use('/admin', adminRouter);

app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  res.status(500).json({ error: 'Błąd serwera', details: err?.message });
});

app.listen(env.PORT, () => {
  console.log(`API nasłuchuje na http://localhost:${env.PORT}`);
});
