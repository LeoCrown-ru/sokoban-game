import { create } from 'zustand';
import { LevelInfo } from '../types';

interface GameState {
  user: { id: string, username: string } | null;
  setUser: (user: { id: string, username: string } | null) => void;
  levels: LevelInfo[];
  setLevels: (levels: LevelInfo[]) => void;
  currentLevelId: number;
  setCurrentLevelId: (id: number) => void;
  steps: number;
  setSteps: (steps: number) => void;
  isVictory: boolean;
  setVictory: (isVictory: boolean) => void;
  personalBest: number | null;
  setPersonalBest: (pb: number | null) => void;
}

export const useGameStore = create<GameState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  levels: [],
  setLevels: (levels) => set({ levels }),
  currentLevelId: 1,
  setCurrentLevelId: (id) => set({ currentLevelId: id }),
  steps: 0,
  setSteps: (steps) => set({ steps }),
  isVictory: false,
  setVictory: (isVictory) => set({ isVictory }),
  personalBest: null,
  setPersonalBest: (pb) => set({ personalBest: pb }),
}));
