// ─────────────────────────────────────────────
//  API Client – localStorage-basiert (PWA, kein Backend)
// ─────────────────────────────────────────────

import type { Quest, Skill, Item } from '../types';

export interface ApiState {
  quests: Quest[];
  totalXP: number;
}

const LS = {
  game:   'adhs_game',   // { quests: Quest[], totalXP: number }
  skills: 'adhs_skills', // Skill[]
  items:  'adhs_items',  // Item[]
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

export const api = {
  // ── Quests / State ─────────────────────────────────────────
  // State wird von useGameStore via useEffect in LS.game persistiert.
  // getState liest daher direkt aus localStorage.
  getState: async (): Promise<ApiState> =>
    readJSON<ApiState>(LS.game, { quests: [], totalXP: 0 }),

  // Gibt sofort eine vollständige Quest zurück – ID + Timestamps werden
  // hier generiert. Der Store übernimmt via RECONCILE_QUEST_ID.
  addQuest: async (body: { title: string; xpReward: number; dueDate?: string }): Promise<Quest> => ({
    id: crypto.randomUUID(),
    ...body,
    status: 'active',
    createdAt: new Date().toISOString(),
  }),

  completeQuest: async (id: string): Promise<Quest> => {
    const { quests } = readJSON<ApiState>(LS.game, { quests: [], totalXP: 0 });
    return quests.find(q => q.id === id) as Quest;
  },

  deleteQuest: async (_id: string): Promise<void> => undefined,

  // ── Skills ─────────────────────────────────────────────────
  getSkills: async (): Promise<Skill[]> =>
    readJSON<Skill[]>(LS.skills, []),

  addSkill: async (body: {
    name: string;
    category?: string;
    level?: number;
    description?: string;
  }): Promise<Skill> => ({
    id: crypto.randomUUID(),
    name: body.name,
    category: body.category ?? 'Allgemein',
    level: body.level ?? 0,
    description: body.description,
    createdAt: new Date().toISOString(),
  }),

  deleteSkill: async (_id: string): Promise<void> => undefined,

  // ── Items ───────────────────────────────────────────────────
  getItems: async (): Promise<Item[]> =>
    readJSON<Item[]>(LS.items, []),

  addItem: async (body: {
    name: string;
    category?: string;
    description?: string;
    quantity?: number;
  }): Promise<Item> => ({
    id: crypto.randomUUID(),
    name: body.name,
    category: body.category ?? 'Allgemein',
    description: body.description,
    quantity: body.quantity ?? 1,
    createdAt: new Date().toISOString(),
  }),

  updateItem: async (id: string, body: { quantity?: number; description?: string }): Promise<Item> => {
    const items = readJSON<Item[]>(LS.items, []);
    return { ...items.find(i => i.id === id)!, ...body };
  },

  deleteItem: async (_id: string): Promise<void> => undefined,
};
