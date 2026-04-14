// ─────────────────────────────────────────────
//  Route: /api/skills
// ─────────────────────────────────────────────

import { Hono } from 'hono';
import { db } from '../db.js';

interface SkillRow {
  id: string;
  name: string;
  category: string;
  level: number;
  description: string | null;
  created_at: string;
}

function rowToDTO(row: SkillRow) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    level: row.level,
    ...(row.description != null && { description: row.description }),
    createdAt: row.created_at,
  };
}

export const skillsRouter = new Hono();

// ── GET /api/skills ───────────────────────────
skillsRouter.get('/', (c) => {
  const rows = db
    .prepare('SELECT * FROM skills ORDER BY category ASC, name ASC')
    .all() as SkillRow[];
  return c.json(rows.map(rowToDTO));
});

// ── POST /api/skills ──────────────────────────
skillsRouter.post('/', async (c) => {
  const body = await c.req.json<{
    name: string;
    category?: string;
    level?: number;
    description?: string;
  }>();

  if (!body.name?.trim()) {
    return c.json({ error: 'name ist erforderlich' }, 400);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    'INSERT INTO skills (id, name, category, level, description, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    body.name.trim(),
    (body.category ?? 'Allgemein').trim(),
    body.level ?? 0,
    body.description ?? null,
    createdAt,
  );

  const row = db.prepare('SELECT * FROM skills WHERE id = ?').get(id) as SkillRow;
  return c.json(rowToDTO(row), 201);
});

// ── DELETE /api/skills/:id ────────────────────
skillsRouter.delete('/:id', (c) => {
  const id = c.req.param('id');
  const skill = db.prepare('SELECT id FROM skills WHERE id = ?').get(id);
  if (!skill) return c.json({ error: 'Skill nicht gefunden' }, 404);

  db.prepare('DELETE FROM skills WHERE id = ?').run(id);
  return new Response(null, { status: 204 });
});
