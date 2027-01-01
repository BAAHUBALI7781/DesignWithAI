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
app.use(cors({ origin: config.clientOrigins, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());
app.use(checkOrigin);

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/designs', designsRouter);
app.use('/api/ai', aiRouter);
app.get('/', (req, res) => res.send('Server is up'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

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
