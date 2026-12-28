import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { pool } from '../db.js';
import { config } from '../config.js';
import { dummyHash, hashPassword, verifyPassword } from '../lib/password.js';
import {
  clearSessionCookie,
  createSession,
  destroySession,
  setSessionCookie,
} from '../lib/sessions.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts, try again later' },
});

const email = z.string().trim().toLowerCase().email().max(255);
const registerBody = z.object({
  email,
  user_name: z.string().trim().min(1).max(100),
  password: z.string().min(8).max(128),
});
const loginBody = z.object({ email, password: z.string().min(1).max(128) });

const publicUser = (u) => ({ user_id: u.user_id, email: u.email, user_name: u.user_name });

router.post('/register', limiter, async (req, res) => {
  const { email, user_name, password } = registerBody.parse(req.body);
  const userId = randomUUID();
  try {
    await pool.execute(
      'INSERT INTO users (user_id, email, user_name, password_hash) VALUES (?, ?, ?, ?)',
      [userId, email, user_name, await hashPassword(password)],
    );
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already registered' });
    throw err;
  }
  const { token, expiresAt } = await createSession(userId);
  setSessionCookie(res, token, expiresAt);
  res.status(201).json({ user: { user_id: userId, email, user_name } });
});

router.post('/login', limiter, async (req, res) => {
  const { email, password } = loginBody.parse(req.body);
  const [rows] = await pool.execute(
    'SELECT user_id, email, user_name, password_hash FROM users WHERE email = ?',
    [email],
  );
  const user = rows[0];
  const ok = await verifyPassword(password, user?.password_hash ?? dummyHash);
  if (!user || !ok) return res.status(401).json({ error: 'Invalid email or password' });

  const { token, expiresAt } = await createSession(user.user_id);
  setSessionCookie(res, token, expiresAt);
  res.json({ user: publicUser(user) });
});

router.post('/logout', async (req, res) => {
  const token = req.cookies?.[config.cookieName];
  if (token) await destroySession(token);
  clearSessionCookie(res);
  res.status(204).end();
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
