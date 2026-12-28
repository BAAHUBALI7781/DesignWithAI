import { config } from '../config.js';
import { getSessionUser } from '../lib/sessions.js';

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[config.cookieName];
  const user = token ? await getSessionUser(token) : null;
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  req.user = user;
  next();
}

// Cookies are SameSite=Lax; this additionally rejects browser requests from other origins.
export function checkOrigin(req, res, next) {
  const safe = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
  const origin = req.headers.origin;
  if (!safe && origin && !config.clientOrigins.includes(origin)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  next();
}
