// ─────────────────────────────────────────────
//  useSkillStore – Skills State + API
// ─────────────────────────────────────────────

import { useReducer, useEffect, useRef } from 'react';
import { Skill } from '../types';
import { api } from '../api/client';

interface SkillState {
  skills: Skill[];
  loading: boolean;
}

type SkillAction =
  | { type: 'SET_SKILLS'; payload: Skill[] }
  | { type: 'ADD_SKILL'; payload: Skill }
  | { type: 'RECONCILE_ID'; payload: { tempId: string; realSkill: Skill } }
  | { type: 'DELETE_SKILL'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean };

const DEFAULT: SkillState = { skills: [], loading: false };

function reducer(state: SkillState, action: SkillAction): SkillState {
  switch (action.type) {
    case 'SET_SKILLS':    return { ...state, skills: action.payload, loading: false };
    case 'SET_LOADING':   return { ...state, loading: action.payload };
    case 'ADD_SKILL':     return { ...state, skills: [action.payload, ...state.skills] };
    case 'RECONCILE_ID':  return {
      ...state,
      skills: state.skills.map(s =>
        s.id === action.payload.tempId ? action.payload.realSkill : s
      ),
    };
    case 'DELETE_SKILL':  return { ...state, skills: state.skills.filter(s => s.id !== action.payload) };
    default: return state;
  }
}

export function useSkillStore() {
  const [state, dispatch] = useReducer(reducer, DEFAULT);
  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);

  // Persistenz
  useEffect(() => {
    if (!state.loading) {
      localStorage.setItem('adhs_skills', JSON.stringify(state.skills));
    }
  }, [state.skills, state.loading]);

  useEffect(() => {
    dispatch({ type: 'SET_LOADING', payload: true });
    api.getSkills()
      .then(skills => dispatch({ type: 'SET_SKILLS', payload: skills }))
      .catch(err => {
        console.error('Fehler beim Laden der Skills:', err);
        dispatch({ type: 'SET_LOADING', payload: false });
      });
  }, []);

  const addSkill = (data: { name: string; category?: string; level?: number; description?: string }) => {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const optimistic: Skill = {
      id: tempId,
      name: data.name,
      category: data.category ?? 'Allgemein',
      level: data.level ?? 0,
      description: data.description,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_SKILL', payload: optimistic });

    api.addSkill(data)
      .then(created => dispatch({ type: 'RECONCILE_ID', payload: { tempId, realSkill: created } }))
      .catch(err => {
        console.error('Skill konnte nicht gespeichert werden:', err);
        dispatch({ type: 'DELETE_SKILL', payload: tempId });
      });
  };

  const deleteSkill = (id: string) => {
    dispatch({ type: 'DELETE_SKILL', payload: id });
    api.deleteSkill(id).catch(err => {
      console.error('Skill konnte nicht gelöscht werden:', err);
      api.getSkills().then(skills => dispatch({ type: 'SET_SKILLS', payload: skills }));
    });
  };

  return { skills: state.skills, loading: state.loading, addSkill, deleteSkill };
}
