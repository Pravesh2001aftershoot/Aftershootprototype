/**
 * Theme store: which L1 semantic token set the app renders with.
 *
 *   dark  — Aftershoot Design System v2 (default, the desktop app)
 *   light — Store V3 light palette (handover.md)
 *
 * Persisted to localStorage so the choice survives reloads. <App/> passes `mode`
 * to <DesignSystemProvider/>, which sets `data-theme` on <html>; every token
 * re-resolves through CSS, so switching never re-renders feature trees.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode } from '../../design-system';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'dark',
      setMode: (mode) => set({ mode }),
      toggle: () => set((s) => ({ mode: s.mode === 'dark' ? 'light' : 'dark' })),
    }),
    { name: 'aftershoot-theme' },
  ),
);
