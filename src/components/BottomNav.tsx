// ─────────────────────────────────────────────
//  BottomNav – globale Navigation
// ─────────────────────────────────────────────

import React from 'react';

export type Screen = 'quests' | 'skills' | 'items';

interface BottomNavProps {
  current: Screen;
  onChange: (screen: Screen) => void;
}

const NAV_ITEMS: { id: Screen; icon: string; label: string }[] = [
  { id: 'quests', icon: '⚔',  label: 'Questlog'  },
  { id: 'skills', icon: '✨', label: 'Skilltree'  },
  { id: 'items',  icon: '🎒', label: 'Items'      },
];

export const BottomNav: React.FC<BottomNavProps> = ({ current, onChange }) => (
  <nav className="bottom-nav">
    {NAV_ITEMS.map(({ id, icon, label }) => (
      <button
        key={id}
        className={`bottom-nav-btn ${current === id ? 'bottom-nav-active' : ''}`}
        onClick={() => onChange(id)}
      >
        <span className="bottom-nav-icon">{icon}</span>
        <span className="bottom-nav-label">{label}</span>
      </button>
    ))}
  </nav>
);
