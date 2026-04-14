// ─────────────────────────────────────────────
//  LevelUpBanner – full-screen level-up celebration
// ─────────────────────────────────────────────

import React, { useEffect } from 'react';
import { LEVEL_TITLES } from '../types';

interface LevelUpBannerProps {
  level: number;
  onDismiss: () => void;
}

export const LevelUpBanner: React.FC<LevelUpBannerProps> = ({ level, onDismiss }) => {
  const title = LEVEL_TITLES[level] ?? 'Held';

  useEffect(() => {
    const t = setTimeout(onDismiss, 4500);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div className="levelup-backdrop" onClick={onDismiss}>
      <div className="levelup-box">
        <div className="levelup-rays" />
        <div className="levelup-dragon">🐉</div>
        <p className="levelup-label">LEVEL UP!</p>
        <p className="levelup-level">Level {level}</p>
        <p className="levelup-title">„{title}"</p>
        <p className="levelup-hint">Tipp zum Schließen</p>
      </div>
    </div>
  );
};
