// ─────────────────────────────────────────────
//  useItemStore – Items State + API
// ─────────────────────────────────────────────

import { useReducer, useEffect, useRef } from 'react';
import { Item } from '../types';
import { api } from '../api/client';

interface ItemState {
  items: Item[];
  loading: boolean;
}

type ItemAction =
  | { type: 'SET_ITEMS'; payload: Item[] }
  | { type: 'ADD_ITEM'; payload: Item }
  | { type: 'RECONCILE_ID'; payload: { tempId: string; realItem: Item } }
  | { type: 'UPDATE_ITEM'; payload: Item }
  | { type: 'DELETE_ITEM'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean };

const DEFAULT: ItemState = { items: [], loading: false };

function reducer(state: ItemState, action: ItemAction): ItemState {
  switch (action.type) {
    case 'SET_ITEMS':   return { ...state, items: action.payload, loading: false };
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'ADD_ITEM':    return { ...state, items: [action.payload, ...state.items] };
    case 'RECONCILE_ID': return {
      ...state,
      items: state.items.map(i =>
        i.id === action.payload.tempId ? action.payload.realItem : i
      ),
    };
    case 'UPDATE_ITEM': return {
      ...state,
      items: state.items.map(i => i.id === action.payload.id ? action.payload : i),
    };
    case 'DELETE_ITEM': return { ...state, items: state.items.filter(i => i.id !== action.payload) };
    default: return state;
  }
}

export function useItemStore() {
  const [state, dispatch] = useReducer(reducer, DEFAULT);
  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);

  // Persistenz
  useEffect(() => {
    if (!state.loading) {
      localStorage.setItem('adhs_items', JSON.stringify(state.items));
    }
  }, [state.items, state.loading]);

  useEffect(() => {
    dispatch({ type: 'SET_LOADING', payload: true });
    api.getItems()
      .then(items => dispatch({ type: 'SET_ITEMS', payload: items }))
      .catch(err => {
        console.error('Fehler beim Laden der Items:', err);
        dispatch({ type: 'SET_LOADING', payload: false });
      });
  }, []);

  const addItem = (data: { name: string; category?: string; description?: string; quantity?: number }) => {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const optimistic: Item = {
      id: tempId,
      name: data.name,
      category: data.category ?? 'Allgemein',
      description: data.description,
      quantity: data.quantity ?? 1,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_ITEM', payload: optimistic });

    api.addItem(data)
      .then(created => dispatch({ type: 'RECONCILE_ID', payload: { tempId, realItem: created } }))
      .catch(err => {
        console.error('Item konnte nicht gespeichert werden:', err);
        dispatch({ type: 'DELETE_ITEM', payload: tempId });
      });
  };

  const updateItem = (id: string, data: { quantity?: number; description?: string }) => {
    const existing = stateRef.current.items.find(i => i.id === id);
    if (!existing) return;
    const optimistic = { ...existing, ...data };
    dispatch({ type: 'UPDATE_ITEM', payload: optimistic });

    api.updateItem(id, data)
      .then(updated => dispatch({ type: 'UPDATE_ITEM', payload: updated }))
      .catch(err => {
        console.error('Item konnte nicht aktualisiert werden:', err);
        dispatch({ type: 'UPDATE_ITEM', payload: existing });
      });
  };

  const deleteItem = (id: string) => {
    dispatch({ type: 'DELETE_ITEM', payload: id });
    api.deleteItem(id).catch(err => {
      console.error('Item konnte nicht gelöscht werden:', err);
      api.getItems().then(items => dispatch({ type: 'SET_ITEMS', payload: items }));
    });
  };

  return { items: state.items, loading: state.loading, addItem, updateItem, deleteItem };
}
