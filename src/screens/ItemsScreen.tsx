// ─────────────────────────────────────────────
//  ItemsScreen – Gegenstände mit Suche
// ─────────────────────────────────────────────

import React, { useState, useMemo } from 'react';
import { useItemStore } from '../store/useItemStore';
import { AddItemModal } from '../components/AddItemModal';

export const ItemsScreen: React.FC = () => {
  const { items, addItem, updateItem, deleteItem } = useItemStore();
  const [showModal, setShowModal] = useState(false);
  const [search,    setSearch]    = useState('');

  const categories = useMemo(() => [...new Set(items.map(i => i.category))].sort(), [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      i => i.name.toLowerCase().includes(q) ||
           i.category.toLowerCase().includes(q) ||
           (i.description ?? '').toLowerCase().includes(q)
    );
  }, [items, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const item of filtered) {
      if (!map.has(item.category)) map.set(item.category, []);
      map.get(item.category)!.push(item);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <div className="screen-content">
      {showModal && (
        <AddItemModal
          existingCategories={categories}
          onAdd={addItem}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* ── Suchleiste ── */}
      <div className="search-bar-wrap">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Items durchsuchen..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => setSearch('')}>✕</button>
        )}
      </div>

      {/* ── Toolbar ── */}
      <div className="screen-toolbar">
        <span className="screen-count">
          {filtered.length} / {items.length} Item{items.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Item-Liste ── */}
      <main className="item-list">
        {items.length === 0 && (
          <div className="empty-state">
            <p className="empty-icon">🎒</p>
            <p className="empty-title">Inventar leer</p>
            <p className="empty-hint">Füge deinen ersten Gegenstand hinzu!</p>
          </div>
        )}

        {items.length > 0 && filtered.length === 0 && (
          <div className="empty-state">
            <p className="empty-icon">🔍</p>
            <p className="empty-title">Keine Treffer</p>
            <p className="empty-hint">Versuche einen anderen Suchbegriff.</p>
          </div>
        )}

        {grouped.map(([cat, catItems]) => (
          <div key={cat} className="skill-category-group">
            <div className="skill-category-header">
              <span className="skill-category-icon">🎒</span>
              <span className="skill-category-name">{cat}</span>
              <span className="skill-category-count">{catItems.length}</span>
            </div>

            {catItems.map(item => (
              <div key={item.id} className="item-card">
                <div className="item-card-body">
                  <div className="item-name-row">
                    <span className="item-name">{item.name}</span>
                    <div className="item-qty-controls">
                      <button
                        className="qty-btn"
                        onClick={() => updateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}
                        title="Weniger"
                      >−</button>
                      <span className="item-qty-badge">{item.quantity}×</span>
                      <button
                        className="qty-btn"
                        onClick={() => updateItem(item.id, { quantity: item.quantity + 1 })}
                        title="Mehr"
                      >+</button>
                    </div>
                  </div>
                  {item.description && (
                    <p className="skill-description">{item.description}</p>
                  )}
                </div>
                <button
                  className="btn-delete"
                  onClick={() => deleteItem(item.id)}
                  title="Item löschen"
                >
                  🗑
                </button>
              </div>
            ))}
          </div>
        ))}
      </main>

      {/* ── FAB ── */}
      <button
        className="fab-add"
        onClick={() => setShowModal(true)}
        title="Neues Item"
      >
        <span className="fab-icon">+</span>
        <span className="fab-label">Item</span>
      </button>
    </div>
  );
};
