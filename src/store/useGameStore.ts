// ─────────────────────────────────────────────
//  Global State Store – useGameStore
//  useReducer für synchronen State +
//  async API-Wrapper mit Optimistic Updates
// ─────────────────────────────────────────────

import React, { useReducer, useEffect, useRef, createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import {
  Quest,
  computePlayerStats,
  XP_OPTIONS,
} from '../types';
import { api } from '../api/client';

// ── State shape ──────────────────────────────
export interface GameState {
  quests: Quest[];
  totalXP: number;
  player: ReturnType<typeof computePlayerStats>;
  lastLevelUp: number | null; // UI-only: Level-Up-Banner anzeigen
}

// ── Actions ───────────────────────────────────
export type GameAction =
  | { type: 'ADD_QUEST'; payload: Omit<Quest, 'status' | 'createdAt'> }
  | { type: 'COMPLETE_QUEST'; payload: { id: string } }
  | { type: 'DELETE_QUEST'; payload: { id: string } }
  | { type: 'RECONCILE_QUEST_ID'; payload: { tempId: string; realId: string; createdAt: string } }
  | { type: 'CLEAR_LEVEL_UP' }
  | { type: 'LOAD_STATE'; payload: GameState };

// ── Initial State ─────────────────────────────
const DEFAULT_STATE: GameState = {
  quests: [],
  totalXP: 0,
  player: computePlayerStats(0),
  lastLevelUp: null,
};

// ── Reducer ───────────────────────────────────
function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.payload;

    case 'ADD_QUEST': {
      const newQuest: Quest = {
        ...action.payload,
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      return { ...state, quests: [newQuest, ...state.quests] };
    }

    case 'RECONCILE_QUEST_ID': {
      return {
        ...state,
        quests: state.quests.map(q =>
          q.id === action.payload.tempId
            ? { ...q, id: action.payload.realId, createdAt: action.payload.createdAt }
            : q
        ),
      };
    }

    case 'COMPLETE_QUEST': {
      const quest = state.quests.find(q => q.id === action.payload.id);
      if (!quest || quest.status === 'completed') return state;

      const updatedQuests = state.quests.map(q =>
        q.id === action.payload.id
          ? { ...q, status: 'completed' as const, completedAt: new Date().toISOString() }
          : q
      );

      const newTotalXP = state.totalXP + quest.xpReward;
      const oldLevel   = state.player.level;
      const newPlayer  = computePlayerStats(newTotalXP);
      const didLevelUp = newPlayer.level > oldLevel;

      return {
        ...state,
        quests: updatedQuests,
        totalXP: newTotalXP,
        player: newPlayer,
        lastLevelUp: didLevelUp ? newPlayer.level : state.lastLevelUp,
      };
    }

    case 'DELETE_QUEST': {
      const quest = state.quests.find(q => q.id === action.payload.id);
      if (!quest) return state;

      // XP abziehen wenn completed Quest gelöscht wird (spiegelt Server-Logik)
      const newTotalXP = quest.status === 'completed'
        ? Math.max(0, state.totalXP - quest.xpReward)
        : state.totalXP;
      const newPlayer = computePlayerStats(newTotalXP);

      return {
        ...state,
        quests: state.quests.filter(q => q.id !== action.payload.id),
        totalXP: newTotalXP,
        player: newPlayer,
      };
    }

    case 'CLEAR_LEVEL_UP':
      return { ...state, lastLevelUp: null };

    default:
      return state;
  }
}

// ── Context ───────────────────────────────────
type GameStoreReturn = ReturnType<typeof _useGameStore>;
const GameStoreContext = createContext<GameStoreReturn | null>(null);

export function GameStoreProvider({ children }: { children: ReactNode }) {
  const store = _useGameStore();
  return React.createElement(GameStoreContext.Provider, { value: store }, children);
}

export function useGameStore(): GameStoreReturn {
  const ctx = useContext(GameStoreContext);
  if (!ctx) throw new Error('useGameStore must be used within GameStoreProvider');
  return ctx;
}

// ── Interne Store-Implementierung ─────────────
function _useGameStore() {
  const [state, dispatch] = useReducer(gameReducer, DEFAULT_STATE);

  // Ref auf aktuellen State für Rollback-Snapshots
  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);

  // Persistenz – State nach jeder Änderung in localStorage schreiben
  useEffect(() => {
    localStorage.setItem('adhs_game', JSON.stringify({
      quests: state.quests,
      totalXP: state.totalXP,
    }));
  }, [state.quests, state.totalXP]);

  // State vom Backend laden beim Mount
  useEffect(() => {
    api.getState()
      .then(data => {
        dispatch({
          type: 'LOAD_STATE',
          payload: {
            quests: data.quests,
            totalXP: data.totalXP,
            player: computePlayerStats(data.totalXP),
            lastLevelUp: null,
          },
        });
      })
      .catch(err => console.error('Fehler beim Laden des Spielstands:', err));
  }, []);

  // ── Exposed actions (Optimistic Updates) ─────

  const addQuest = (data: { title: string; xpReward: number; dueDate?: string }) => {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const snapshot = stateRef.current;

    dispatch({ type: 'ADD_QUEST', payload: { ...data, id: tempId } });

    api.addQuest(data)
      .then(created => {
        dispatch({
          type: 'RECONCILE_QUEST_ID',
          payload: { tempId, realId: created.id, createdAt: created.createdAt },
        });
      })
      .catch(err => {
        console.error('Quest konnte nicht gespeichert werden:', err);
        dispatch({ type: 'LOAD_STATE', payload: snapshot });
      });
  };

  const completeQuest = (id: string) => {
    const snapshot = stateRef.current;
    dispatch({ type: 'COMPLETE_QUEST', payload: { id } });

    api.completeQuest(id).catch(err => {
      console.error('Quest konnte nicht abgeschlossen werden:', err);
      dispatch({ type: 'LOAD_STATE', payload: snapshot });
    });
  };

  const deleteQuest = (id: string) => {
    const snapshot = stateRef.current;
    dispatch({ type: 'DELETE_QUEST', payload: { id } });

    api.deleteQuest(id).catch(err => {
      console.error('Quest konnte nicht gelöscht werden:', err);
      dispatch({ type: 'LOAD_STATE', payload: snapshot });
    });
  };

  const clearLevelUp = () => {
    dispatch({ type: 'CLEAR_LEVEL_UP' });
  };

  return { state, addQuest, completeQuest, deleteQuest, clearLevelUp, XP_OPTIONS };
}
