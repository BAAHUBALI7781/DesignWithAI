import { app } from './app.js';
import { config } from './config.js';
import { pool } from './db.js';
import { purgeExpiredSessions } from './lib/sessions.js';

const purgeTimer = setInterval(
  () => purgeExpiredSessions().catch((err) => console.error('Session purge failed', err)),
  60 * 60 * 1000,
);
purgeTimer.unref();

const server = app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});

function shutdown() {
  server.close(() => pool.end().finally(() => process.exit(0)));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
