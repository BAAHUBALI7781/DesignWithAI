import { createHash, randomBytes } from 'node:crypto';
import { pool } from '../db.js';
import { config } from '../config.js';

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export async function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + config.sessionTtlMs);
  await pool.execute('INSERT INTO sessions (session_id, user_id, expires_at) VALUES (?, ?, ?)', [
    hashToken(token),
    userId,
    expiresAt,
  ]);
  return { token, expiresAt };
}

export async function getSessionUser(token) {
  const [rows] = await pool.execute(
    `SELECT u.user_id, u.email, u.user_name
       FROM sessions s JOIN users u ON u.user_id = s.user_id
      WHERE s.session_id = ? AND s.expires_at > ?`,
    [hashToken(token), new Date()],
  );
  return rows[0] ?? null;
}

export async function destroySession(token) {
  await pool.execute('DELETE FROM sessions WHERE session_id = ?', [hashToken(token)]);
}

export async function purgeExpiredSessions() {
  await pool.execute('DELETE FROM sessions WHERE expires_at <= ?', [new Date()]);
}

export function setSessionCookie(res, token, expiresAt) {
  res.cookie(config.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    expires: expiresAt,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(config.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    path: '/',
  });
}
