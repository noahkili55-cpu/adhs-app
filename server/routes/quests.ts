// ─────────────────────────────────────────────
//  Route: /api/quests
// ─────────────────────────────────────────────

import { Hono } from 'hono';
import { db } from '../db.js';
import { rowToDTO, type QuestRow } from '../types.js';

export const questsRouter = new Hono();

// ── POST /api/quests ──────────────────────────
questsRouter.post('/', async (c) => {
  const body = await c.req.json<{
    title: string;
    xpReward: number;
    dueDate?: string;
  }>();

  if (!body.title?.trim()) {
    return c.json({ error: 'title ist erforderlich' }, 400);
  }
  if (!body.xpReward || body.xpReward <= 0) {
    return c.json({ error: 'xpReward muss positiv sein' }, 400);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    'INSERT INTO quests (id, title, xp_reward, due_date, status, created_at) VALUES (?, ?, ?, ?, \'active\', ?)'
  ).run(id, body.title.trim(), body.xpReward, body.dueDate ?? null, createdAt);

  const row = db.prepare('SELECT * FROM quests WHERE id = ?').get(id) as QuestRow;
  return c.json(rowToDTO(row), 201);
});

// ── PATCH /api/quests/:id/complete ───────────
questsRouter.patch('/:id/complete', (c) => {
  const id = c.req.param('id');
  const quest = db
    .prepare('SELECT * FROM quests WHERE id = ?')
    .get(id) as QuestRow | undefined;

  if (!quest) return c.json({ error: 'Quest nicht gefunden' }, 404);

  // Idempotent: bereits abgeschlossene Quest einfach zurückgeben
  if (quest.status === 'completed') return c.json(rowToDTO(quest), 200);

  const completedAt = new Date().toISOString();

  // Atomare Transaktion: Quest abschließen + XP gutschreiben
  db.transaction(() => {
    db.prepare(
      "UPDATE quests SET status = 'completed', completed_at = ? WHERE id = ?"
    ).run(completedAt, id);
    db.prepare(
      'UPDATE player SET total_xp = total_xp + ? WHERE id = 1'
    ).run(quest.xp_reward);
  })();

  const updated = db.prepare('SELECT * FROM quests WHERE id = ?').get(id) as QuestRow;
  return c.json(rowToDTO(updated), 200);
});

// ── DELETE /api/quests/:id ────────────────────
questsRouter.delete('/:id', (c) => {
  const id = c.req.param('id');
  const quest = db
    .prepare('SELECT * FROM quests WHERE id = ?')
    .get(id) as QuestRow | undefined;

  if (!quest) return c.json({ error: 'Quest nicht gefunden' }, 404);

  if (quest.status === 'completed') {
    // Abgeschlossene Quest gelöscht → XP abziehen (auf min. 0)
    db.transaction(() => {
      db.prepare('DELETE FROM quests WHERE id = ?').run(id);
      db.prepare(
        'UPDATE player SET total_xp = MAX(0, total_xp - ?) WHERE id = 1'
      ).run(quest.xp_reward);
    })();
  } else {
    db.prepare('DELETE FROM quests WHERE id = ?').run(id);
  }

  return new Response(null, { status: 204 });
});
