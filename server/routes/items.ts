// ─────────────────────────────────────────────
//  Route: /api/items
// ─────────────────────────────────────────────

import { Hono } from 'hono';
import { db } from '../db.js';

interface ItemRow {
  id: string;
  name: string;
  category: string;
  description: string | null;
  quantity: number;
  created_at: string;
}

function rowToDTO(row: ItemRow) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    ...(row.description != null && { description: row.description }),
    quantity: row.quantity,
    createdAt: row.created_at,
  };
}

export const itemsRouter = new Hono();

// ── GET /api/items ────────────────────────────
itemsRouter.get('/', (c) => {
  const rows = db
    .prepare('SELECT * FROM items ORDER BY category ASC, name ASC')
    .all() as ItemRow[];
  return c.json(rows.map(rowToDTO));
});

// ── POST /api/items ───────────────────────────
itemsRouter.post('/', async (c) => {
  const body = await c.req.json<{
    name: string;
    category?: string;
    description?: string;
    quantity?: number;
  }>();

  if (!body.name?.trim()) {
    return c.json({ error: 'name ist erforderlich' }, 400);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    'INSERT INTO items (id, name, category, description, quantity, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    body.name.trim(),
    (body.category ?? 'Allgemein').trim(),
    body.description ?? null,
    body.quantity ?? 1,
    createdAt,
  );

  const row = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as ItemRow;
  return c.json(rowToDTO(row), 201);
});

// ── PATCH /api/items/:id ──────────────────────
itemsRouter.patch('/:id', async (c) => {
  const id = c.req.param('id');
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as ItemRow | undefined;
  if (!item) return c.json({ error: 'Item nicht gefunden' }, 404);

  const body = await c.req.json<{ quantity?: number; description?: string }>();

  db.prepare(
    'UPDATE items SET quantity = ?, description = ? WHERE id = ?'
  ).run(
    body.quantity ?? item.quantity,
    body.description !== undefined ? body.description : item.description,
    id,
  );

  const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as ItemRow;
  return c.json(rowToDTO(updated), 200);
});

// ── DELETE /api/items/:id ─────────────────────
itemsRouter.delete('/:id', (c) => {
  const id = c.req.param('id');
  const item = db.prepare('SELECT id FROM items WHERE id = ?').get(id);
  if (!item) return c.json({ error: 'Item nicht gefunden' }, 404);

  db.prepare('DELETE FROM items WHERE id = ?').run(id);
  return new Response(null, { status: 204 });
});
