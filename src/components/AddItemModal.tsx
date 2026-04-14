// ─────────────────────────────────────────────
//  AddItemModal – Item hinzufügen
// ─────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';

interface AddItemModalProps {
  existingCategories: string[];
  onAdd: (data: { name: string; category?: string; description?: string; quantity?: number }) => void;
  onClose: () => void;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({ existingCategories, onAdd, onClose }) => {
  const [name,        setName]        = useState('');
  const [category,    setCategory]    = useState('');
  const [description, setDescription] = useState('');
  const [quantity,    setQuantity]    = useState(1);
  const [error,       setError]       = useState('');
  const [showSuggest, setShowSuggest] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const suggestions = existingCategories.filter(
    c => c.toLowerCase().includes(category.toLowerCase()) && c !== category
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Bitte einen Namen eingeben!'); return; }
    onAdd({
      name: name.trim(),
      category: category.trim() || 'Allgemein',
      description: description.trim() || undefined,
      quantity: quantity > 0 ? quantity : 1,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <div className="ornament-line" />
          <h2 className="modal-title">🎒 Neues Item</h2>
          <div className="ornament-line" />
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Name */}
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              ref={inputRef}
              type="text"
              className="form-input"
              placeholder="z. B. Eisenschwert..."
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              maxLength={60}
            />
            {error && <p className="form-error">{error}</p>}
          </div>

          {/* Kategorie */}
          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Kategorie</label>
            <input
              type="text"
              className="form-input"
              placeholder="z. B. Waffen, Rüstung, Tränke..."
              value={category}
              onChange={e => { setCategory(e.target.value); setShowSuggest(true); }}
              onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
              maxLength={40}
            />
            {showSuggest && suggestions.length > 0 && (
              <div className="autocomplete-list">
                {suggestions.map(s => (
                  <button
                    key={s}
                    type="button"
                    className="autocomplete-item"
                    onMouseDown={() => { setCategory(s); setShowSuggest(false); }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Menge */}
          <div className="form-group">
            <label className="form-label">Menge</label>
            <input
              type="number"
              className="form-input form-number"
              min={1}
              max={9999}
              value={quantity}
              onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
            />
          </div>

          {/* Beschreibung */}
          <div className="form-group">
            <label className="form-label">
              Beschreibung <span className="form-optional">(optional)</span>
            </label>
            <textarea
              className="form-input form-textarea"
              placeholder="Kurze Beschreibung..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              maxLength={200}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Abbrechen</button>
            <button type="submit" className="btn-create">🎒 Hinzufügen</button>
          </div>
        </form>
      </div>
    </div>
  );
};
