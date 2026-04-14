// ─────────────────────────────────────────────
//  AddQuestModal – overlay dialog to create a quest
// ─────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import { XP_OPTIONS } from '../types';

interface AddQuestModalProps {
  onAdd: (data: { title: string; xpReward: number; dueDate?: string }) => void;
  onClose: () => void;
}

export const AddQuestModal: React.FC<AddQuestModalProps> = ({ onAdd, onClose }) => {
  const [title,   setTitle]   = useState('');
  const [xp,      setXp]      = useState(20);
  const [dueDate, setDueDate] = useState('');
  const [error,   setError]   = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const todayISO = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Bitte einen Quest-Namen eingeben!');
      return;
    }
    onAdd({
      title: title.trim(),
      xpReward: xp,
      dueDate: dueDate || undefined,
    });
    onClose();
  };

  const handleBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdrop}>
      <div className="modal-box">
        {/* Header */}
        <div className="modal-header">
          <div className="ornament-line" />
          <h2 className="modal-title">📜 Neue Quest</h2>
          <div className="ornament-line" />
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Quest title */}
          <div className="form-group">
            <label className="form-label">Quest-Name</label>
            <input
              ref={inputRef}
              type="text"
              className="form-input"
              placeholder="z. B. Zimmer aufräumen..."
              value={title}
              onChange={e => { setTitle(e.target.value); setError(''); }}
              maxLength={80}
            />
            {error && <p className="form-error">{error}</p>}
          </div>

          {/* XP selector */}
          <div className="form-group">
            <label className="form-label">XP-Belohnung</label>
            <div className="xp-selector">
              {XP_OPTIONS.map(opt => (
                <button
                  key={opt}
                  type="button"
                  className={`xp-chip ${xp === opt ? 'xp-chip-active' : ''}`}
                  onClick={() => setXp(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
            <p className="form-hint">Ausgewählt: <strong>{xp} XP</strong></p>
          </div>

          {/* Optional due date */}
          <div className="form-group">
            <label className="form-label">
              Ablaufdatum <span className="form-optional">(optional)</span>
            </label>
            <input
              type="date"
              className="form-input form-date"
              min={todayISO}
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Abbrechen
            </button>
            <button type="submit" className="btn-create">
              ⚔ Quest erstellen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
