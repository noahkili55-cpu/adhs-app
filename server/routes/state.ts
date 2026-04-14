// ─────────────────────────────────────────────
//  Route: GET /api/state
// ─────────────────────────────────────────────

import { Hono } from 'hono';
import { db } from '../db.js';
import { rowToDTO, type QuestRow } from '../types.js';

export const stateRouter = new Hono();

stateRouter.get('/', (c) => {
  const quests = db
    .prepare('SELECT * FROM quests ORDER BY created_at DESC')
    .all() as QuestRow[];

  const player = db
    .prepare('SELECT total_xp FROM player WHERE id = 1')
    .get() as { total_xp: number };

  return c.json({
    quests: quests.map(rowToDTO),
    totalXP: player.total_xp,
  });
});
