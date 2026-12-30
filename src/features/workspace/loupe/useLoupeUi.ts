/**
 * Loupe-local UI state: zoom/pan, info card, face targeting, live slider draft,
 * duplicates-strip preferences. Shared by canvas, bottom bar, strips and side panel.
 */
import { create } from 'zustand';

export interface DupPrefs { sortByImportance: boolean; cycle: boolean; colorBorder: boolean }

const DUP_KEY = 'rawux.dupStripPrefs.v1';
const ZOOM_KEY = 'rawux.zoomPrefs.v2';
const read = <T,>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? { ...d, ...JSON.parse(v) } : d;
  } catch {
    return d;
  }
};

interface LoupeUi {
  /** Absolute scale vs. natural pixels; null = Fit. */
  scale: number | null;
  pan: { x: number; y: number };
  lastScale: number;
  /** Published by the canvas so the bottom bar can show %. */
  fitScale: number;
  fillScale: number;
  zoomedToFace: number | null;
  /** Request from side panel / keys: zoom to face index (nonce forces re-run). */
  faceRequest: { index: number; nonce: number } | null;
  hoverFace: number | null;
  infoOpen: boolean;
  infoPos: { x: number; y: number };
  /** Live slider value while dragging (not yet in history). */
  draft: { photoId: number; key: string; value: number } | null;
  dupPrefs: DupPrefs;
  persistZoom: { cull: boolean; edit: boolean };

  setZoom: (scale: number | null, pan?: { x: number; y: number }) => void;
  setPan: (pan: { x: number; y: number }) => void;
  publishFit: (fit: number, fill: number) => void;
  requestFace: (index: number) => void;
  setZoomedToFace: (i: number | null) => void;
  setHoverFace: (i: number | null) => void;
  setInfo: (open: boolean, pos?: { x: number; y: number }) => void;
  setDraft: (d: LoupeUi['draft']) => void;
  setDupPrefs: (p: Partial<DupPrefs>) => void;
  setPersistZoom: (mode: 'cull' | 'edit', v: boolean) => void;
}

let nonce = 0;

export const useLoupeUi = create<LoupeUi>((set, get) => ({
  scale: null,
  pan: { x: 0, y: 0 },
  lastScale: 1,
  fitScale: 1,
  fillScale: 1,
  zoomedToFace: null,
  faceRequest: null,
  hoverFace: null,
  infoOpen: false,
  infoPos: { x: 12, y: 12 },
  draft: null,
  dupPrefs: read<DupPrefs>(DUP_KEY, { sortByImportance: false, cycle: true, colorBorder: true }),
  persistZoom: read(ZOOM_KEY, { cull: true, edit: false }),

  setZoom: (scale, pan = { x: 0, y: 0 }) =>
    set((s) => ({ scale, pan, lastScale: scale ?? s.lastScale, zoomedToFace: scale === null ? null : s.zoomedToFace })),
  setPan: (pan) => set({ pan }),
  publishFit: (fitScale, fillScale) => {
    const s = get();
    if (s.fitScale !== fitScale || s.fillScale !== fillScale) set({ fitScale, fillScale });
  },
  requestFace: (index) => set({ faceRequest: { index, nonce: ++nonce } }),
  setZoomedToFace: (zoomedToFace) => set({ zoomedToFace }),
  setHoverFace: (hoverFace) => set({ hoverFace }),
  setInfo: (infoOpen, pos) => set((s) => ({ infoOpen, infoPos: pos ?? s.infoPos })),
  setDraft: (draft) => set({ draft }),
  setDupPrefs: (p) => {
    const dupPrefs = { ...get().dupPrefs, ...p };
    localStorage.setItem(DUP_KEY, JSON.stringify(dupPrefs));
    set({ dupPrefs });
  },
  setPersistZoom: (mode, v) => {
    const persistZoom = { ...get().persistZoom, [mode]: v };
    localStorage.setItem(ZOOM_KEY, JSON.stringify(persistZoom));
    set({ persistZoom });
  },
}));

/** True when focus is in a text field or a dialog is open — view-local keys must not fire. */
export function keysBlocked(e: KeyboardEvent) {
  const el = e.target as HTMLElement | null;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return true;
  return !!document.querySelector('[role="dialog"], [role="menu"]');
}
