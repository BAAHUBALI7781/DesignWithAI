import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { pool, parseJson } from '../db.js';
import { config } from '../config.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const id = z.uuid();
const designData = z.looseObject({
  nodes: z.array(z.any()),
  edges: z.array(z.any()),
});
const name = z.string().trim().min(1).max(255);

const createBody = z.object({ name, data: designData.default({ nodes: [], edges: [] }) });
const updateBody = z
  .object({ version: z.int().positive(), name: name.optional(), data: designData.optional() })
  .refine((b) => b.name !== undefined || b.data !== undefined, 'Nothing to update');

const withData = (row) => ({ ...row, data: parseJson(row.data) });

async function findDesign(conn, designId, userId, { lock = false } = {}) {
  const [rows] = await conn.execute(
    `SELECT design_id, name, data, version, created_at, updated_at
       FROM designs WHERE design_id = ? AND user_id = ?${lock ? ' FOR UPDATE' : ''}`,
    [designId, userId],
  );
  return rows[0] ?? null;
}

async function snapshot(conn, designId, data) {
  const [[{ next }]] = await conn.execute(
    'SELECT CAST(COALESCE(MAX(version_no), 0) + 1 AS UNSIGNED) AS next FROM design_versions WHERE design_id = ?',
    [designId],
  );
  const versionId = randomUUID();
  await conn.execute(
    'INSERT INTO design_versions (version_id, design_id, version_no, data) VALUES (?, ?, ?, ?)',
    [versionId, designId, next, JSON.stringify(data)],
  );
  await conn.execute('DELETE FROM design_versions WHERE design_id = ? AND version_no <= ?', [
    designId,
    next - config.maxVersionsPerDesign,
  ]);
  return { version_id: versionId, version_no: next };
}

async function inTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

router.get('/', async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT design_id, name, version, created_at, updated_at
       FROM designs WHERE user_id = ? ORDER BY updated_at DESC`,
    [req.user.user_id],
  );
  res.json({ designs: rows });
});

router.post('/', async (req, res) => {
  const { name, data } = createBody.parse(req.body);
  const designId = randomUUID();
  await pool.execute('INSERT INTO designs (design_id, user_id, name, data) VALUES (?, ?, ?, ?)', [
    designId,
    req.user.user_id,
    name,
    JSON.stringify(data),
  ]);
  res.status(201).json({ design: withData(await findDesign(pool, designId, req.user.user_id)) });
});

router.get('/:designId', async (req, res) => {
  const design = await findDesign(pool, id.parse(req.params.designId), req.user.user_id);
  if (!design) return res.status(404).json({ error: 'Design not found' });
  res.json({ design: withData(design) });
});

router.put('/:designId', async (req, res) => {
  const designId = id.parse(req.params.designId);
  const { version, name, data } = updateBody.parse(req.body);
  const [result] = await pool.execute(
    `UPDATE designs
        SET name = COALESCE(?, name), data = COALESCE(?, data), version = version + 1
      WHERE design_id = ? AND user_id = ? AND version = ?`,
    [name ?? null, data ? JSON.stringify(data) : null, designId, req.user.user_id, version],
  );
  if (result.affectedRows === 0) {
    const current = await findDesign(pool, designId, req.user.user_id);
    if (!current) return res.status(404).json({ error: 'Design not found' });
    return res
      .status(409)
      .json({ error: 'Design was modified elsewhere', current_version: current.version });
  }
  res.json({ design: withData(await findDesign(pool, designId, req.user.user_id)) });
});

router.delete('/:designId', async (req, res) => {
  const [result] = await pool.execute('DELETE FROM designs WHERE design_id = ? AND user_id = ?', [
    id.parse(req.params.designId),
    req.user.user_id,
  ]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Design not found' });
  res.status(204).end();
});

router.get('/:designId/versions', async (req, res) => {
  const designId = id.parse(req.params.designId);
  if (!(await findDesign(pool, designId, req.user.user_id))) {
    return res.status(404).json({ error: 'Design not found' });
  }
  const [rows] = await pool.execute(
    `SELECT version_id, version_no, created_at
       FROM design_versions WHERE design_id = ? ORDER BY version_no DESC`,
    [designId],
  );
  res.json({ versions: rows });
});

router.post('/:designId/versions', async (req, res) => {
  const designId = id.parse(req.params.designId);
  const created = await inTransaction(async (conn) => {
    const design = await findDesign(conn, designId, req.user.user_id, { lock: true });
    return design && snapshot(conn, designId, parseJson(design.data));
  });
  if (!created) return res.status(404).json({ error: 'Design not found' });
  res.status(201).json({ version: created });
});

router.get('/:designId/versions/:versionId', async (req, res) => {
  const designId = id.parse(req.params.designId);
  if (!(await findDesign(pool, designId, req.user.user_id))) {
    return res.status(404).json({ error: 'Design not found' });
  }
  const [rows] = await pool.execute(
    `SELECT version_id, version_no, data, created_at
       FROM design_versions WHERE design_id = ? AND version_id = ?`,
    [designId, id.parse(req.params.versionId)],
  );
  if (!rows[0]) return res.status(404).json({ error: 'Version not found' });
  res.json({ version: withData(rows[0]) });
});

router.post('/:designId/versions/:versionId/restore', async (req, res) => {
  const designId = id.parse(req.params.designId);
  const versionId = id.parse(req.params.versionId);
  const restored = await inTransaction(async (conn) => {
    const design = await findDesign(conn, designId, req.user.user_id, { lock: true });
    if (!design) return null;
    const [rows] = await conn.execute(
      'SELECT data FROM design_versions WHERE design_id = ? AND version_id = ?',
      [designId, versionId],
    );
    if (!rows[0]) return null;
    await snapshot(conn, designId, parseJson(design.data));
    await conn.execute('UPDATE designs SET data = ?, version = version + 1 WHERE design_id = ?', [
      JSON.stringify(parseJson(rows[0].data)),
      designId,
    ]);
    return findDesign(conn, designId, req.user.user_id);
  });
  if (!restored) return res.status(404).json({ error: 'Design or version not found' });
  res.json({ design: withData(restored) });
});

export default router;
