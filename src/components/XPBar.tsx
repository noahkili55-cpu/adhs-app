// ─────────────────────────────────────────────
//  XPBar – Skyrim-style top HUD bar
// ─────────────────────────────────────────────

import React from 'react';
import { PlayerStats, LEVEL_TITLES, MAX_LEVEL } from '../types';

interface XPBarProps {
  player: PlayerStats;
}

export const XPBar: React.FC<XPBarProps> = ({ player }) => {
  const { level, currentXP, xpForNextLevel } = player;
  const pct = Math.min((currentXP / xpForNextLevel) * 100, 100);
  const title = LEVEL_TITLES[level] ?? 'Unbekannt';
  const isMaxLevel = level >= MAX_LEVEL;

  return (
    <div className="xp-bar-container">
      {/* ── Ornamental top border ── */}
      <div className="ornament-line" />

      <div className="xp-bar-inner">
        {/* Left: Dragon symbol */}
        <div className="dragon-icon">
          <span>🐉</span>
        </div>

        {/* Center: Level + Bar + XP info */}
        <div className="xp-center">
          <div className="level-title-row">
            <span className="level-badge">LVL {level}</span>
            <span className="level-title">{title}</span>
            {isMaxLevel && <span className="max-badge">MAX</span>}
          </div>

          {/* XP Progress bar */}
          <div className="xp-track">
            <div
              className="xp-fill"
              style={{ width: `${pct}%` }}
            >
              <div className="xp-shimmer" />
            </div>
            {/* Tick marks */}
            {[25, 50, 75].map(p => (
              <div
                key={p}
                className="xp-tick"
                style={{ left: `${p}%` }}
              />
            ))}
          </div>

          <div className="xp-numbers">
            {isMaxLevel ? (
              <span className="xp-max-text">⚔ Maximales Level erreicht ⚔</span>
            ) : (
              <>
                <span>{currentXP} / {xpForNextLevel} XP</span>
                <span className="xp-pct">{Math.round(pct)}%</span>
              </>
            )}
          </div>
        </div>

        {/* Right: Total XP */}
        <div className="total-xp-box">
          <span className="total-xp-label">Gesamt</span>
          <span className="total-xp-value">{player.totalXP}</span>
          <span className="total-xp-label">XP</span>
        </div>
      </div>

      {/* ── Ornamental bottom border ── */}
      <div className="ornament-line" />
    </div>
  );
};
