// ─────────────────────────────────────────────
//  SkillMindmap – SVG radiales Mindmap-Layout
// ─────────────────────────────────────────────

import React, { useMemo, useRef, useEffect } from 'react';
import { Skill } from '../types';

interface SkillMindmapProps {
  skills: Skill[];
  playerTitle: string;
  playerLevel: number;
}

function polarToCart(cx: number, cy: number, angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
}

function wrapText(text: string, maxChars = 10): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length > maxChars) {
      if (current) lines.push(current);
      // Langes einzelnes Wort: in zwei Hälften umbrechen statt abschneiden
      if (w.length > maxChars) {
        const mid = Math.ceil(w.length / 2);
        lines.push(w.slice(0, mid) + '-');
        current = w.slice(mid);
      } else {
        current = w;
      }
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// Quadratische Bezier von (x1,y1) → (x2,y2) mit leichter Kurve
function curvePath(x1: number, y1: number, x2: number, y2: number, curvature = 0.2): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cpx = mx - dy * curvature;
  const cpy = my + dx * curvature;
  return `M ${x1} ${y1} Q ${cpx} ${cpy} ${x2} ${y2}`;
}

export const SkillMindmap: React.FC<SkillMindmapProps> = ({ skills, playerTitle, playerLevel }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const s of skills) {
      if (!map.has(s.category)) map.set(s.category, []);
      map.get(s.category)!.push(s);
    }
    return Array.from(map.entries());
  }, [skills]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop  = (el.scrollHeight - el.clientHeight) / 2;
  }, [skills.length]);

  if (skills.length === 0) {
    return (
      <div className="mindmap-empty">
        <p className="empty-icon">✨</p>
        <p className="empty-title">Keine Fähigkeiten vorhanden</p>
        <p className="empty-hint">Füge deine erste Fähigkeit hinzu!</p>
      </div>
    );
  }

  const catCount = grouped.length;
  const maxSkillsPerCat = Math.max(...grouped.map(([, s]) => s.length));

  // Dynamische Radien — mehr Kategorien = weiter auseinander
  const CAT_RADIUS = Math.max(220, 180 + catCount * 16);
  const SKILL_STEP = 130;
  const maxReach = CAT_RADIUS + SKILL_STEP * maxSkillsPerCat;
  const PADDING = 110;
  const half = maxReach + PADDING;
  const W = half * 2;
  const H = half * 2;
  const CX = half;
  const CY = half;

  return (
    <div className="mindmap-container" ref={containerRef}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        style={{ display: 'block' }}
        aria-label="Skill Mindmap"
      >
        <defs>
          {/* Glow-Filter für hohe-Level Nodes */}
          <filter id="glow-bright" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-soft" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Radial gradient für Zentrum-Node */}
          <radialGradient id="center-grad" cx="50%" cy="35%" r="65%">
            <stop offset="0%"   stopColor="#2a1e08" />
            <stop offset="100%" stopColor="#0a0805" />
          </radialGradient>
          {/* Gradient für Kategorie-Nodes */}
          <radialGradient id="cat-grad" cx="50%" cy="35%" r="65%">
            <stop offset="0%"   stopColor="#1e1508" />
            <stop offset="100%" stopColor="#100c04" />
          </radialGradient>
        </defs>

        {/* ── Pass 1: Alle Linien (immer unter Kreisen) ── */}
        {grouped.map(([cat, catSkills], catIdx) => {
          const catAngle = (360 / catCount) * catIdx;
          const [catX, catY] = polarToCart(CX, CY, catAngle, CAT_RADIUS);
          return (
            <g key={`lines-${cat}`}>
              <path
                d={curvePath(CX, CY, catX, catY, 0)}
                stroke="#8a6e2f" strokeWidth={1.5} strokeDasharray="5 4" fill="none" opacity={0.7}
              />
              {catSkills.map((skill, skillIdx) => {
                const skillRadius = CAT_RADIUS + SKILL_STEP * (skillIdx + 1);
                const [sx, sy] = polarToCart(CX, CY, catAngle, skillRadius);
                return (
                  <path
                    key={skill.id}
                    d={curvePath(catX, catY, sx, sy, 0.15)}
                    stroke="#8a6e2f" strokeWidth={1.5} strokeDasharray="5 4" fill="none" opacity={0.7}
                  />
                );
              })}
            </g>
          );
        })}

        {/* ── Pass 2: Alle Knoten (immer über Linien) ── */}
        {grouped.map(([cat, catSkills], catIdx) => {
          const catAngle = (360 / catCount) * catIdx;
          const [catX, catY] = polarToCart(CX, CY, catAngle, CAT_RADIUS);
          return (
            <g key={`nodes-${cat}`}>
              {/* Skill-Nodes */}
              {catSkills.map((skill, skillIdx) => {
                const skillRadius = CAT_RADIUS + SKILL_STEP * (skillIdx + 1);
                const [sx, sy] = polarToCart(CX, CY, catAngle, skillRadius);
                const nameLines = wrapText(skill.name, 10);
                return (
                  <g key={skill.id}>
                    <circle cx={sx} cy={sy} r={43} fill="none" stroke="rgba(201,168,76,0.15)" strokeWidth={1} />
                    <circle cx={sx} cy={sy} r={40} fill="url(#cat-grad)" stroke="#c9a84c" strokeWidth={1.5} />
                    {nameLines.map((line, li, arr) => (
                      <text
                        key={li}
                        x={sx}
                        y={sy + (li - (arr.length - 1) / 2) * 15 - 7}
                        textAnchor="middle" dominantBaseline="middle"
                        fill="#c9a84c" fontSize={13}
                        fontFamily="Cinzel, Georgia, serif" fontWeight="bold"
                      >
                        {line}
                      </text>
                    ))}
                    <text
                      x={sx} y={sy + 22}
                      textAnchor="middle" dominantBaseline="middle"
                      fill="#c9a84c" fontSize={12} fontFamily="Cinzel, Georgia, serif"
                    >
                      {skill.level}
                    </text>
                  </g>
                );
              })}

              {/* Kategorie-Node */}
              <circle cx={catX} cy={catY} r={48} fill="url(#cat-grad)" stroke="#c9a84c" strokeWidth={2} />
              <circle cx={catX} cy={catY} r={52} fill="none" stroke="rgba(201,168,76,0.15)" strokeWidth={1} />
              {wrapText(cat, 10).map((line, li, arr) => (
                <text
                  key={li}
                  x={catX}
                  y={catY + (li - (arr.length - 1) / 2) * 16}
                  textAnchor="middle" dominantBaseline="middle"
                  fill="#c9a84c" fontSize={14}
                  fontFamily="Cinzel, Georgia, serif" fontWeight="bold"
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}

        {/* ── Zentraler Knoten ── */}
        <circle cx={CX} cy={CY} r={80} fill="none" stroke="rgba(201,168,76,0.12)" strokeWidth={1} />
        <circle cx={CX} cy={CY} r={74} fill="none" stroke="rgba(201,168,76,0.20)" strokeWidth={1} />
        <circle cx={CX} cy={CY} r={68} fill="url(#center-grad)" stroke="#c9a84c" strokeWidth={2}
          filter="url(#glow-soft)" />
        <circle cx={CX} cy={CY} r={62} fill="none" stroke="rgba(201,168,76,0.3)" strokeWidth={1} />

        {/* Titel */}
        <text x={CX} y={CY - 16} textAnchor="middle" fill="#e8c96d" fontSize={17}
          fontFamily="Cinzel Decorative, Georgia, serif" fontWeight="bold">
          {playerTitle.length > 12 ? playerTitle.slice(0, 11) + '…' : playerTitle}
        </text>
        <text x={CX} y={CY + 6} textAnchor="middle" fill="#9e8e72" fontSize={14}
          fontFamily="Cinzel, Georgia, serif">
          Level {playerLevel}
        </text>
        <text x={CX} y={CY + 26} textAnchor="middle" fill="rgba(201,168,76,0.5)" fontSize={14}
          fontFamily="Cinzel, Georgia, serif">
          ⚔
        </text>
      </svg>
    </div>
  );
};
