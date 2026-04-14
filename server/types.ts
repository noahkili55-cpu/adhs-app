// ─────────────────────────────────────────────
//  Server Types
// ─────────────────────────────────────────────

// DB-Row (snake_case, wie better-sqlite3 es zurückgibt)
export interface QuestRow {
  id: string;
  title: string;
  xp_reward: number;
  due_date: string | null;
  status: 'active' | 'completed';
  completed_at: string | null;
  created_at: string;
}

// Frontend-DTO (camelCase, spiegelt src/types Quest)
export interface QuestDTO {
  id: string;
  title: string;
  xpReward: number;
  dueDate?: string;
  status: 'active' | 'completed';
  completedAt?: string;
  createdAt: string;
}

export function rowToDTO(row: QuestRow): QuestDTO {
  return {
    id: row.id,
    title: row.title,
    xpReward: row.xp_reward,
    ...(row.due_date != null && { dueDate: row.due_date }),
    status: row.status,
    ...(row.completed_at != null && { completedAt: row.completed_at }),
    createdAt: row.created_at,
  };
}
