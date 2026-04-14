// ─────────────────────────────────────────────
//  Types – ADHS Questlog App
// ─────────────────────────────────────────────

export type QuestStatus = 'active' | 'completed';

export interface Quest {
  id: string;
  title: string;
  xpReward: number;
  dueDate?: string; // ISO date string (optional)
  status: QuestStatus;
  completedAt?: string; // ISO timestamp
  createdAt: string;   // ISO timestamp
}

export interface PlayerStats {
  level: number;
  currentXP: number;
  totalXP: number; // all-time accumulated XP
  xpForNextLevel: number;
}

// XP thresholds per level (index = level, value = total XP needed to REACH that level)
export const LEVEL_THRESHOLDS: number[] = [
  0,    // Level 1  – start
  100,  // Level 2
  250,  // Level 3
  500,  // Level 4
  900,  // Level 5
  1400, // Level 6
  2000, // Level 7
  2800, // Level 8
  3800, // Level 9
  5000, // Level 10
  6500, // Level 11
  8500, // Level 12
  11000,// Level 13
  14000,// Level 14
  18000,// Level 15 – Dragonborn
];

export const MAX_LEVEL = LEVEL_THRESHOLDS.length;

export const LEVEL_TITLES: Record<number, string> = {
  1:  'Novize',
  2:  'Lehrling',
  3:  'Geselle',
  4:  'Kämpfer',
  5:  'Krieger',
  6:  'Veteran',
  7:  'Meister',
  8:  'Hüter',
  9:  'Legionär',
  10: 'Champion',
  11: 'Ritter',
  12: 'Held',
  13: 'Legende',
  14: 'Dragonborn',
  15: '⚔ Dovahkiin ⚔',
};

export const XP_OPTIONS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

// ── Skill ─────────────────────────────────────
export interface Skill {
  id: string;
  name: string;
  category: string;
  level: number;        // 0–100
  description?: string;
  createdAt: string;
}

// ── Item ──────────────────────────────────────
export interface Item {
  id: string;
  name: string;
  category: string;
  description?: string;
  quantity: number;
  createdAt: string;
}

export function computePlayerStats(totalXP: number): PlayerStats {
  let level = 1;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXP >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }
  level = Math.min(level, MAX_LEVEL);

  const currentLevelXP = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextLevelXP    = LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];

  const currentXP     = totalXP - currentLevelXP;
  const xpForNextLevel = nextLevelXP - currentLevelXP;

  return { level, currentXP, totalXP, xpForNextLevel };
}
