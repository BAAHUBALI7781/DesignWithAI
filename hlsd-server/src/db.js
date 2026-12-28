import mysql from 'mysql2/promise';
import { config } from './config.js';

export const pool = mysql.createPool({
  ...config.db,
  charset: 'utf8mb4',
  timezone: 'Z',
  connectionLimit: 10,
});

pool.pool.on('connection', (conn) => {
  conn.query("SET time_zone = '+00:00'");
});

// MySQL returns JSON columns parsed; MariaDB returns them as strings.
export function parseJson(value) {
  return typeof value === 'string' ? JSON.parse(value) : value;
}
