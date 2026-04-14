// ─────────────────────────────────────────────
//  QuestlogScreen – Quests (ohne globalen Header)
// ─────────────────────────────────────────────

import React, { useState, useMemo } from 'react';
import { useGameStore } from '../store/useGameStore';
import { QuestCard } from '../components/QuestCard';
import { AddQuestModal } from '../components/AddQuestModal';
import { LevelUpBanner } from '../components/LevelUpBanner';
import { Quest } from '../types';

type FilterTab = 'active' | 'completed' | 'all';

export const QuestlogScreen: React.FC = () => {
  const { state, addQuest, completeQuest, deleteQuest, clearLevelUp } = useGameStore();
  const [showModal, setShowModal] = useState(false);
  const [filter,    setFilter]    = useState<FilterTab>('active');

  const filtered = useMemo<Quest[]>(() => {
    if (filter === 'active')    return state.quests.filter(q => q.status === 'active');
    if (filter === 'completed') return state.quests.filter(q => q.status === 'completed');
    return state.quests;
  }, [state.quests, filter]);

  const activeCnt    = state.quests.filter(q => q.status === 'active').length;
  const completedCnt = state.quests.filter(q => q.status === 'completed').length;

  return (
    <div className="screen-content">
      {/* ── Level Up Banner ── */}
      {state.lastLevelUp && (
        <LevelUpBanner level={state.lastLevelUp} onDismiss={clearLevelUp} />
      )}

      {/* ── Add Quest Modal ── */}
      {showModal && (
        <AddQuestModal
          onAdd={addQuest}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* ── Filter Tabs ── */}
      <div className="tab-row">
        {(['active', 'completed', 'all'] as FilterTab[]).map(tab => (
          <button
            key={tab}
            className={`tab-btn ${filter === tab ? 'tab-active' : ''}`}
            onClick={() => setFilter(tab)}
          >
            {tab === 'active'    && `⚔ Aktiv (${activeCnt})`}
            {tab === 'completed' && `✅ Erledigt (${completedCnt})`}
            {tab === 'all'       && `📜 Alle (${state.quests.length})`}
          </button>
        ))}
      </div>

      {/* ── Quest List ── */}
      <main className="quest-list">
        {filtered.length === 0 && (
          <div className="empty-state">
            <p className="empty-icon">📜</p>
            <p className="empty-title">
              {filter === 'active'
                ? 'Keine aktiven Quests'
                : filter === 'completed'
                ? 'Noch keine Quest abgeschlossen'
                : 'Questlog ist leer'}
            </p>
            <p className="empty-hint">
              {filter === 'active'
                ? 'Erstelle deine erste Quest!'
                : 'Schließe eine Quest ab, um hier Einträge zu sehen.'}
            </p>
          </div>
        )}

        {filtered.map(quest => (
          <QuestCard
            key={quest.id}
            quest={quest}
            onComplete={completeQuest}
            onDelete={deleteQuest}
          />
        ))}
      </main>

      {/* ── Floating Add Button ── */}
      <button
        className="fab-add"
        onClick={() => setShowModal(true)}
        title="Neue Quest erstellen"
      >
        <span className="fab-icon">+</span>
        <span className="fab-label">Quest</span>
      </button>

      {/* ── Footer ── */}
      <footer className="app-footer">
        <div className="ornament-line" />
        <p className="footer-text">⚔ ADHS Questlog ⚔</p>
      </footer>
    </div>
  );
};
