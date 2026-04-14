// ─────────────────────────────────────────────
//  QuestCard – single quest item
// ─────────────────────────────────────────────

import React, { useState } from 'react';
import { Quest } from '../types';

interface QuestCardProps {
  quest: Quest;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

function isDueToday(dueDate?: string): boolean {
  if (!dueDate) return false;
  const today = new Date().toISOString().split('T')[0];
  return dueDate === today;
}

function isOverdue(dueDate?: string): boolean {
  if (!dueDate) return false;
  return dueDate < new Date().toISOString().split('T')[0];
}

export const QuestCard: React.FC<QuestCardProps> = ({ quest, onComplete, onDelete }) => {
  const [completing, setCompleting] = useState(false);
  const [deleting, setDeleting]     = useState(false);
  const isCompleted = quest.status === 'completed';
  const overdue     = isOverdue(quest.dueDate);
  const dueToday    = isDueToday(quest.dueDate);

  const handleComplete = () => {
    if (isCompleted || completing) return;
    setCompleting(true);
    setTimeout(() => onComplete(quest.id), 400);
  };

  const handleDelete = () => {
    setDeleting(true);
    setTimeout(() => onDelete(quest.id), 300);
  };

  return (
    <div className={`quest-card ${isCompleted ? 'quest-completed' : ''} ${deleting ? 'quest-deleting' : ''} ${completing ? 'quest-completing' : ''}`}>
      {/* Glow border accent */}
      <div className="quest-card-accent" />

      <div className="quest-card-body">
        {/* ── Quest icon + title ── */}
        <div className="quest-title-row">
          <span className="quest-icon">
            {isCompleted ? '✅' : '📜'}
          </span>
          <div className="quest-title-block">
            <h3 className={`quest-title ${isCompleted ? 'quest-title-done' : ''}`}>
              {quest.title}
            </h3>
            {/* Due date badge */}
            {quest.dueDate && !isCompleted && (
              <span className={`due-badge ${overdue ? 'due-overdue' : dueToday ? 'due-today' : 'due-normal'}`}>
                {overdue ? '⚠ Überfällig: ' : dueToday ? '⏰ Heute: ' : '📅 '}
                {formatDate(quest.dueDate)}
              </span>
            )}
            {isCompleted && quest.completedAt && (
              <span className="completed-badge">
                ✓ Abgeschlossen am {formatDate(quest.completedAt)}
              </span>
            )}
          </div>
        </div>

        {/* ── XP reward + actions ── */}
        <div className="quest-footer">
          <div className="xp-reward-badge">
            <span className="xp-star">⭐</span>
            <span className="xp-reward-text">+{quest.xpReward} XP</span>
          </div>

          <div className="quest-actions">
            {!isCompleted && (
              <button
                className={`btn-complete ${completing ? 'btn-completing' : ''}`}
                onClick={handleComplete}
                disabled={completing}
                title="Quest abschließen"
              >
                {completing ? '...' : '⚔ Abschließen'}
              </button>
            )}
            <button
              className="btn-delete"
              onClick={handleDelete}
              title="Quest löschen"
            >
              🗑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
