import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { ZodError } from 'zod';
import { config } from './config.js';
import { checkOrigin } from './middleware/auth.js';
import aiRouter from './routes/ai.js';
import authRouter from './routes/auth.js';
import designsRouter from './routes/designs.js';

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy);
app.use(cors({ origin: config.clientOrigins, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());
app.use(checkOrigin);

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/designs', designsRouter);
app.use('/api/ai', aiRouter);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// In production this server also serves the built web app, so both share one origin.
const webDir = fileURLToPath(new URL('../../hlsd-app/dist', import.meta.url));
if (existsSync(webDir)) {
  app.use(express.static(webDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(webDir, 'index.html'));
  });
} else {
  app.get('/', (req, res) => res.send('Server is up'));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Invalid request',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Malformed JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Payload too large' });
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
