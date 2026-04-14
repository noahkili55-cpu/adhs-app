// ─────────────────────────────────────────────
//  Server – Hono + Node.js
// ─────────────────────────────────────────────

import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stateRouter } from './routes/state.js';
import { questsRouter } from './routes/quests.js';
import { skillsRouter } from './routes/skills.js';
import { itemsRouter } from './routes/items.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = new Hono();

app.use('*', logger());

// ── API-Routen ────────────────────────────────
app.route('/api/state', stateRouter);
app.route('/api/quests', questsRouter);
app.route('/api/skills', skillsRouter);
app.route('/api/items', itemsRouter);

// ── Production: gebündeltes HTML ausliefern ───
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '..', 'dist');
  app.use('/*', serveStatic({ root: distPath }));
  app.get('*', async (c) => {
    const html = await readFile(path.join(distPath, 'index.html'), 'utf-8');
    return c.html(html);
  });
}

// ── Server starten ────────────────────────────
const PORT = Number(process.env.PORT ?? 3001);

serve({ fetch: app.fetch, port: PORT }, () => {
  console.log(`\n⚔  ADHS Questlog Server läuft auf http://localhost:${PORT}\n`);
});
