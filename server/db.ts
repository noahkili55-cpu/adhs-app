// ─────────────────────────────────────────────
//  Database – SQLite via better-sqlite3
// ─────────────────────────────────────────────

import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'questlog.db');

export const db = new Database(DB_PATH);

// WAL-Mode: bessere Lese-Performance, atomare Writes
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS player (
    id        INTEGER PRIMARY KEY CHECK (id = 1),
    total_xp  INTEGER NOT NULL DEFAULT 0
  );

  INSERT OR IGNORE INTO player (id, total_xp) VALUES (1, 0);

  CREATE TABLE IF NOT EXISTS quests (
    id           TEXT    PRIMARY KEY,
    title        TEXT    NOT NULL,
    xp_reward    INTEGER NOT NULL,
    due_date     TEXT,
    status       TEXT    NOT NULL DEFAULT 'active'
                         CHECK (status IN ('active', 'completed')),
    completed_at TEXT,
    created_at   TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS skills (
    id          TEXT    PRIMARY KEY,
    name        TEXT    NOT NULL,
    category    TEXT    NOT NULL DEFAULT 'Allgemein',
    level       INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    created_at  TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS items (
    id          TEXT    PRIMARY KEY,
    name        TEXT    NOT NULL,
    category    TEXT    NOT NULL DEFAULT 'Allgemein',
    description TEXT,
    quantity    INTEGER NOT NULL DEFAULT 1,
    created_at  TEXT    NOT NULL
  );
`);
