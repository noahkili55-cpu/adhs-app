// ─────────────────────────────────────────────
//  SkilltreeScreen – Fähigkeiten + Mindmap
// ─────────────────────────────────────────────

import React, { useState, useMemo } from 'react';
import { useSkillStore } from '../store/useSkillStore';
import { SkillMindmap } from '../components/SkillMindmap';
import { AddSkillModal } from '../components/AddSkillModal';

type ViewMode = 'list' | 'mindmap';

interface SkilltreeScreenProps {
  playerTitle: string;
  playerLevel: number;
}

export const SkilltreeScreen: React.FC<SkilltreeScreenProps> = ({ playerTitle, playerLevel }) => {
  const { skills, addSkill, deleteSkill } = useSkillStore();
  const [view,      setView]      = useState<ViewMode>('list');
  const [showModal, setShowModal] = useState(false);

  const categories = useMemo(() => [...new Set(skills.map(s => s.category))].sort(), [skills]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof skills>();
    for (const s of skills) {
      if (!map.has(s.category)) map.set(s.category, []);
      map.get(s.category)!.push(s);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [skills]);

  return (
    <div className="screen-content">
      {showModal && (
        <AddSkillModal
          existingCategories={categories}
          onAdd={addSkill}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* ── Toolbar ── */}
      <div className="screen-toolbar">
        <span className="screen-count">{skills.length} Fähigkeit{skills.length !== 1 ? 'en' : ''}</span>
        <div className="view-toggle">
          <button
            className={`view-btn ${view === 'list' ? 'view-btn-active' : ''}`}
            onClick={() => setView('list')}
          >
            ☰ Liste
          </button>
          <button
            className={`view-btn ${view === 'mindmap' ? 'view-btn-active' : ''}`}
            onClick={() => setView('mindmap')}
          >
            ✦ Mindmap
          </button>
        </div>
      </div>

      {/* ── Mindmap ── */}
      {view === 'mindmap' && (
        <SkillMindmap
          skills={skills}
          playerTitle={playerTitle}
          playerLevel={playerLevel}
        />
      )}

      {/* ── Liste ── */}
      {view === 'list' && (
        <main className="skill-list">
          {skills.length === 0 && (
            <div className="empty-state">
              <p className="empty-icon">✨</p>
              <p className="empty-title">Keine Fähigkeiten vorhanden</p>
              <p className="empty-hint">Füge deine erste Fähigkeit hinzu!</p>
            </div>
          )}

          {grouped.map(([cat, catSkills]) => (
            <div key={cat} className="skill-category-group">
              <div className="skill-category-header">
                <span className="skill-category-icon">✦</span>
                <span className="skill-category-name">{cat}</span>
                <span className="skill-category-count">{catSkills.length}</span>
              </div>

              {catSkills.map(skill => (
                <div key={skill.id} className="skill-card">
                  <div className="skill-card-body">
                    <div className="skill-name-row">
                      <span className="skill-name">{skill.name}</span>
                      <span className="skill-level-badge">Lvl {skill.level}</span>
                    </div>
                    {skill.description && (
                      <p className="skill-description">{skill.description}</p>
                    )}
                    {/* Level-Balken */}
                    <div className="skill-level-bar-track">
                      <div
                        className="skill-level-bar-fill"
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                  <button
                    className="btn-delete"
                    onClick={() => deleteSkill(skill.id)}
                    title="Fähigkeit löschen"
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>
          ))}
        </main>
      )}

      {/* ── FAB ── */}
      <button
        className="fab-add"
        onClick={() => setShowModal(true)}
        title="Neue Fähigkeit"
      >
        <span className="fab-icon">+</span>
        <span className="fab-label">Skill</span>
      </button>
    </div>
  );
};
