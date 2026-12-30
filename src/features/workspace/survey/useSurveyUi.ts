/** Survey state shared by the view and its side panel. Reset when Survey unmounts. */
import { create } from 'zustand';

export interface CellView { zoom: number; x: number; y: number }
export const FIT: CellView = { zoom: 100, x: 0, y: 0 };

interface SurveyUi {
  /** Photo ids in comparison order. */
  members: number[];
  photosInView: number;
  sync: boolean;
  cycle: boolean;
  shared: CellView;
  views: Record<number, CellView>;
  face: number | null;
  preview: boolean;
  setMembers: (m: number[]) => void;
  set: (p: Partial<Omit<SurveyUi, 'set' | 'setMembers' | 'viewOf' | 'setView' | 'reset'>>) => void;
  viewOf: (id: number) => CellView;
  setView: (id: number, v: CellView) => void;
  reset: () => void;
}

export const useSurveyUi = create<SurveyUi>((set, get) => ({
  members: [],
  photosInView: 4,
  sync: true,
  cycle: true,
  shared: FIT,
  views: {},
  face: null,
  preview: false,
  setMembers: (members) => set({ members }),
  set: (p) => set(p),
  viewOf: (id) => (get().sync ? get().shared : get().views[id] ?? FIT),
  setView: (id, v) => (get().sync ? set({ shared: v }) : set((s) => ({ views: { ...s.views, [id]: v } }))),
  reset: () => set({ shared: FIT, views: {}, face: null }),
}));

export function clampView(v: CellView): CellView {
  const zoom = Math.max(100, Math.min(1600, v.zoom));
  if (zoom <= 100) return FIT;
  const m = (zoom / 100 - 1) / 2;
  return { zoom, x: Math.max(-m, Math.min(m, v.x)), y: Math.max(-m, Math.min(m, v.y)) };
}
