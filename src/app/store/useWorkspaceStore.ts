/**
 * Album workspace store — everything about the open album:
 * photos, tab/view, selection, ratings, flags, highlights, edits, AI runs,
 * filters, panels, undo/redo. Reset by `initAlbum` on every album open.
 *
 * In memory only (like the original prototype): a reload loses it.
 */
import { create } from 'zustand';
import type { Rating } from '../../design-system';
import { generateAlbumPhotos, dupId, type Photo } from '../data/photos';
import { hash, plural } from '../lib/hash';
import { applyFilterPatch, defaultCullFilters, emptyFilters, type FilterSet, type ImageStatus } from './filters';
import { useAppStore } from './useAppStore';

export type Tab = 'cull' | 'edit' | 'tether';
export type View = 'grid' | 'loupe' | 'survey';
export type GridRail = 'aiCulling' | 'aiEditing' | 'aiRetouching';
export type LoupeTool = 'aiCulling' | 'editing' | 'crop' | 'masking' | 'retouching' | 'background' | 'objectRemoval' | 'history' | 'tethering';
export type RunStatus = 'idle' | 'running' | 'complete';
export type CullMode = 'assisted' | 'automated';
export type EditValue = number | string;
export type Edits = Record<string, EditValue>;

export const ACTION_RUN_DURATION_MS = 1400;

/** One recorded change: prev/next values per photo and key. `key` = 'rating' | 'edit:<name>'. */
export interface Effect { photoId: number; key: string; prev: EditValue | undefined; next: EditValue | undefined }
export interface HistoryStep { label: string; detail?: string; effects: Effect[]; view?: View; tab?: Tab; photoId?: number }

interface WorkspaceState {
  albumName: string;
  photos: Photo[];
  byId: Map<number, Photo>;
  tab: Tab;
  view: View;
  currentId: number;
  selection: number[];
  ratings: Record<number, Rating>;
  flagged: Record<number, true>;
  highlighted: Record<number, true>;
  edits: Record<number, Edits>;
  cull: { status: RunStatus; mode: CullMode };
  aiEdit: { status: RunStatus; profile: string };
  filters: { cull: FilterSet; edit: FilterSet };
  panelOpen: boolean;
  gridRail: GridRail;
  loupeTool: LoupeTool;
  /** 0–100 → columns (see zoomToCols). */
  tileSize: number;
  before: boolean;
  undoStack: HistoryStep[];
  redoStack: HistoryStep[];
  clipboard: { fromId: number; edits: Edits } | null;
  modals: { cullSettings: boolean; editSettings: boolean; exportFolder: number | null; shortcuts: boolean; sync: null | 'copy' | 'sync' };

  initAlbum: (opts: { name: string; set: string; count: number; isNew: boolean; tethered: boolean; section: 'cull' | 'edit' | 'retouch' }) => void;
  setTab: (t: Tab) => void;
  setView: (v: View) => void;
  select: (id: number, mode?: 'only' | 'toggle' | 'range', visibleIds?: number[]) => void;
  setSelection: (ids: number[], currentId?: number) => void;
  setRating: (ids: number[], r: Rating) => void;
  toggleFlag: (ids: number[]) => void;
  toggleHighlight: (ids: number[]) => void;
  setEdit: (ids: number[], key: string, value: EditValue | undefined, label?: string) => void;
  resetEdits: (ids: number[], prefix?: string) => void;
  /** Add `delta` to a numeric edit on each photo (per-photo values; one undo step). */
  nudgeEdit: (ids: number[], key: string, delta: number, opts?: { min?: number; max?: number; base?: number }) => void;
  /** Reset an explicit list of edit keys on the given photos as one undo step (section ↺). */
  resetKeys: (ids: number[], keys: string[], label?: string) => void;
  undo: () => void;
  redo: () => void;
  startCull: (mode: CullMode) => void;
  startAiEdit: (profile: string) => void;
  setFilters: (patch: Partial<FilterSet>, tab?: 'cull' | 'edit') => void;
  clearFilters: (tab?: 'cull' | 'edit') => void;
  setPanelOpen: (open: boolean) => void;
  setGridRail: (r: GridRail) => void;
  setLoupeTool: (t: LoupeTool) => void;
  setTileSize: (n: number) => void;
  setBefore: (b: boolean) => void;
  copyEdits: () => void;
  pasteEdits: (ids: number[]) => void;
  capture: () => void;
  openModal: (m: keyof WorkspaceState['modals'], value?: unknown) => void;
  closeModal: (m: keyof WorkspaceState['modals']) => void;
}

export const zoomToCols = (z: number) => (z < 17 ? 5 : z < 50 ? 4 : z <= 83 ? 3 : 2);
export const filterKey = (tab: Tab): 'cull' | 'edit' => (tab === 'cull' ? 'cull' : 'edit');

const EDIT_LABELS: Record<string, string> = {
  temp: 'Temperature', tint: 'Tint', exposure: 'Exposure', contrast: 'Contrast', highlights: 'Highlights', shadows: 'Shadows',
  whites: 'Whites', blacks: 'Blacks', texture: 'Texture', clarity: 'Clarity', dehaze: 'Dehaze', vibrance: 'Vibrance', saturation: 'Saturation',
};
export const editLabel = (key: string) => EDIT_LABELS[key.replace(/^edit:/, '')] ?? key.replace(/^\w+:/, '');

/** Statuses read from stored edits. */
export function statusOf(edits: Edits | undefined): ImageStatus[] {
  if (!edits) return ['unmodified'];
  const keys = Object.keys(edits);
  const s: ImageStatus[] = [];
  if (keys.some((k) => k.startsWith('edit:') || k.startsWith('crop:') || k === 'profile')) s.push('edited');
  if (keys.some((k) => k.startsWith('retouch:') || k.startsWith('bg:') || k.startsWith('removal:'))) s.push('retouched');
  if (keys.some((k) => k.startsWith('removal:'))) s.push('distractionRemoved');
  return s.length ? s : ['unmodified'];
}

/** Invented "past edits" on 5 of every 6 images so Before/After and Image Status have something to show. */
function seedEdits(photos: Photo[]): Record<number, Edits> {
  const out: Record<number, Edits> = {};
  for (const p of photos) {
    if (p.dup > 0 || p.image % 6 === 5) continue;
    const h = hash(`seed:${p.id}`);
    out[p.id] = {
      'edit:exposure': (h % 30) - 8,
      'edit:contrast': (h >> 4) % 24,
      'edit:temp': 5000 + ((h >> 8) % 1200) - 300,
      'edit:vibrance': (h >> 12) % 20,
    };
  }
  return out;
}

const apply = (s: WorkspaceState, effects: Effect[], dir: 'prev' | 'next') => {
  const ratings = { ...s.ratings };
  const edits = { ...s.edits };
  for (const e of effects) {
    const v = e[dir];
    if (e.key === 'rating') {
      if (v === undefined) delete ratings[e.photoId];
      else ratings[e.photoId] = v as Rating;
    } else {
      const cur = { ...(edits[e.photoId] ?? {}) };
      if (v === undefined) delete cur[e.key];
      else cur[e.key] = v;
      if (Object.keys(cur).length) edits[e.photoId] = cur;
      else delete edits[e.photoId];
    }
  }
  return { ratings, edits };
};

const toast = (message: string, detail?: string) => useAppStore.getState().showToast({ message, detail });

export const useWorkspaceStore = create<WorkspaceState>((set, get) => {
  const record = (step: HistoryStep) => {
    const s = get();
    const next = apply(s, step.effects, 'next');
    set({ ...next, undoStack: [...s.undoStack, { ...step, view: s.view, tab: s.tab }].slice(-200), redoStack: [] });
  };

  return {
    albumName: '',
    photos: [],
    byId: new Map(),
    tab: 'cull',
    view: 'grid',
    currentId: 0,
    selection: [0],
    ratings: {},
    flagged: {},
    highlighted: {},
    edits: {},
    cull: { status: 'idle', mode: 'automated' },
    aiEdit: { status: 'idle', profile: 'My Style 3' },
    filters: { cull: defaultCullFilters(), edit: emptyFilters() },
    panelOpen: true,
    gridRail: 'aiCulling',
    loupeTool: 'aiCulling',
    tileSize: 55,
    before: false,
    undoStack: [],
    redoStack: [],
    clipboard: null,
    modals: { cullSettings: false, editSettings: false, exportFolder: null, shortcuts: false, sync: null },

    initAlbum: ({ name, set: photoSet, count, isNew, tethered, section }) => {
      const photos = tethered ? [] : generateAlbumPhotos(photoSet, count);
      const byId = new Map(photos.map((p) => [p.id, p]));
      const start = isNew || tethered ? photos[0] : photos.find((p) => p.image === 15 && p.dup === 0) ?? photos[0];
      const tab: Tab = tethered ? 'tether' : section === 'cull' ? 'cull' : 'edit';
      // Bundled albums open with an Automated cull already complete plus a few manual ratings.
      const ratings: Record<number, Rating> = {};
      if (!isNew) photos.filter((p) => p.image < 27 && p.dup === 0 && p.image % 4 === 0).forEach((p) => (ratings[p.id] = p.aiRating));
      set({
        albumName: name,
        photos,
        byId,
        tab,
        view: tethered ? 'loupe' : 'grid',
        currentId: start?.id ?? 0,
        selection: start ? [start.id] : [],
        ratings,
        flagged: {},
        highlighted: {},
        edits: seedEdits(photos),
        cull: { status: isNew || tethered ? 'idle' : 'complete', mode: 'automated' },
        aiEdit: { status: 'idle', profile: 'My Style 3' },
        filters: { cull: defaultCullFilters(), edit: emptyFilters() },
        panelOpen: true,
        gridRail: tab === 'cull' ? 'aiCulling' : section === 'retouch' ? 'aiRetouching' : 'aiEditing',
        loupeTool: tethered ? 'tethering' : tab === 'cull' ? 'aiCulling' : section === 'retouch' ? 'retouching' : 'editing',
        tileSize: 55,
        before: false,
        undoStack: [],
        redoStack: [],
        modals: { cullSettings: false, editSettings: false, exportFolder: null, shortcuts: false, sync: null },
      });
    },

    setTab: (tab) => {
      const s = get();
      if (tab === s.tab) return;
      const view: View = s.view === 'survey' && tab !== 'cull' ? 'grid' : s.view;
      set({
        tab,
        view,
        panelOpen: true,
        before: false,
        gridRail: tab === 'cull' ? 'aiCulling' : s.gridRail === 'aiRetouching' ? 'aiRetouching' : 'aiEditing',
        loupeTool: tab === 'cull' ? 'aiCulling' : tab === 'tether' ? 'tethering' : s.gridRail === 'aiRetouching' ? 'retouching' : 'editing',
      });
    },

    setView: (view) => {
      const s = get();
      if (view === 'survey' && !(s.tab === 'cull' && s.cull.status === 'complete')) return;
      if (s.tab === 'tether') return;
      let gridRail = s.gridRail;
      if (view === 'grid' && s.view === 'loupe' && s.tab === 'edit') {
        gridRail = ['retouching', 'background', 'objectRemoval'].includes(s.loupeTool) ? 'aiRetouching' : 'aiEditing';
      }
      set({ view, gridRail });
    },

    select: (id, mode = 'only', visibleIds = []) => {
      const s = get();
      if (mode === 'only') return set({ currentId: id, selection: [id] });
      if (mode === 'toggle') {
        const has = s.selection.includes(id);
        if (has && s.selection.length === 1) return set({ currentId: id });
        return set({ currentId: id, selection: has ? s.selection.filter((x) => x !== id) : [...s.selection, id] });
      }
      const a = visibleIds.indexOf(s.currentId);
      const b = visibleIds.indexOf(id);
      if (a < 0 || b < 0) return set({ currentId: id, selection: [id] });
      const [lo, hi] = a < b ? [a, b] : [b, a];
      set({ selection: visibleIds.slice(lo, hi + 1) });
    },

    setSelection: (ids, currentId) => set((s) => ({ selection: ids.length ? ids : [s.currentId], currentId: currentId ?? s.currentId })),

    setRating: (ids, r) => {
      const s = get();
      const effects = ids.map((id) => ({ photoId: id, key: 'rating', prev: s.ratings[id], next: r as EditValue }));
      const first = s.byId.get(ids[0]);
      record({ label: `Rating : ${r}★`, detail: ids.length > 1 ? plural(ids.length, 'image') : first?.name, effects, photoId: ids[0] });
    },

    toggleFlag: (ids) => {
      const s = get();
      const allOn = ids.every((id) => s.flagged[id]);
      const flagged = { ...s.flagged };
      ids.forEach((id) => (allOn ? delete flagged[id] : (flagged[id] = true)));
      set({ flagged });
    },

    toggleHighlight: (ids) => {
      const s = get();
      const allOn = ids.every((id) => s.highlighted[id]);
      const highlighted = { ...s.highlighted };
      ids.forEach((id) => (allOn ? delete highlighted[id] : (highlighted[id] = true)));
      set({ highlighted });
      toast(allOn ? `Removed ${plural(ids.length, 'photo')} from Highlights` : `Added ${plural(ids.length, 'photo')} to Highlights`);
    },

    setEdit: (ids, key, value, label) => {
      const s = get();
      const effects = ids.map((id) => ({ photoId: id, key, prev: s.edits[id]?.[key], next: value }));
      if (effects.every((e) => e.prev === e.next)) return;
      const first = s.byId.get(ids[0]);
      record({
        label: label ?? `${editLabel(key)} : ${value ?? 'Reset'}`,
        detail: ids.length > 1 ? `Editing · ${plural(ids.length, 'image')}` : `${first?.name ?? ''} · Editing`,
        effects,
        photoId: ids[0],
      });
    },

    resetEdits: (ids, prefix) => {
      const s = get();
      const effects: Effect[] = [];
      ids.forEach((id) =>
        Object.entries(s.edits[id] ?? {}).forEach(([key, prev]) => {
          if (!prefix || key.startsWith(prefix)) effects.push({ photoId: id, key, prev, next: undefined });
        }),
      );
      if (!effects.length) return;
      record({ label: 'Reset', detail: plural(ids.length, 'photo'), effects, photoId: ids[0] });
      if (ids.length > 1) toast(`Reset ${plural(ids.length, 'photo')}`);
    },

    resetKeys: (ids, keys, label = 'Reset section') => {
      const s = get();
      const effects: Effect[] = [];
      ids.forEach((id) => keys.forEach((key) => {
        const prev = s.edits[id]?.[key];
        if (prev !== undefined) effects.push({ photoId: id, key, prev, next: undefined });
      }));
      if (!effects.length) return;
      record({ label, detail: s.byId.get(ids[0])?.name, effects, photoId: ids[0] });
    },

    nudgeEdit: (ids, key, delta, opts = {}) => {
      const s = get();
      const { min = -100, max = 100, base = 0 } = opts;
      const effects: Effect[] = ids.map((id) => {
        const prev = s.edits[id]?.[key];
        const cur = typeof prev === 'number' ? prev : base;
        const next = Math.max(min, Math.min(max, cur + delta));
        return { photoId: id, key, prev, next: next === base ? undefined : next };
      });
      if (effects.every((e) => e.prev === e.next)) return;
      record({
        label: `${editLabel(key)} : ${delta > 0 ? '+' : ''}${delta}`,
        detail: ids.length > 1 ? `Quick Edits · ${plural(ids.length, 'image')}` : `${s.byId.get(ids[0])?.name ?? ''} · Quick Edits`,
        effects,
        photoId: ids[0],
      });
    },

    undo: () => {
      const s = get();
      const step = s.undoStack[s.undoStack.length - 1];
      if (!step) return toast('Nothing to undo');
      const next = apply(s, step.effects, 'prev');
      const target = step.photoId !== undefined && s.byId.has(step.photoId) ? step.photoId : s.currentId;
      set({ ...next, undoStack: s.undoStack.slice(0, -1), redoStack: [...s.redoStack, step], currentId: target, selection: [target] });
      toast(`Undone · ${step.label}`, step.detail);
    },

    redo: () => {
      const s = get();
      const step = s.redoStack[s.redoStack.length - 1];
      if (!step) return toast('Nothing to redo');
      const next = apply(s, step.effects, 'next');
      set({ ...next, redoStack: s.redoStack.slice(0, -1), undoStack: [...s.undoStack, step] });
      toast(`Redone · ${step.label}`, step.detail);
    },

    startCull: (mode) => {
      set({ cull: { status: 'running', mode }, modals: { ...get().modals, cullSettings: false } });
      setTimeout(() => {
        set((s) => ({
          cull: { status: 'complete', mode },
          tab: 'cull',
          gridRail: 'aiCulling',
          panelOpen: true,
          filters: { ...s.filters, cull: defaultCullFilters() },
        }));
        toast(mode === 'automated' ? 'AI Cull complete' : 'AI Assisted Cull complete');
      }, ACTION_RUN_DURATION_MS);
    },

    startAiEdit: (profile) => {
      set({ aiEdit: { status: 'running', profile }, modals: { ...get().modals, editSettings: false } });
      setTimeout(() => {
        const s = get();
        if (profile !== 'Crop & Straighten only') {
          const effects = s.photos.map((p) => ({ photoId: p.id, key: 'profile', prev: s.edits[p.id]?.profile, next: profile as EditValue }));
          record({ label: `AI Profile : ${profile}`, detail: `Editing · ${plural(s.photos.length, 'image')}`, effects });
        }
        set({ aiEdit: { status: 'complete', profile }, tab: 'edit', gridRail: 'aiEditing', panelOpen: true });
        toast('AI Edit complete', profile);
      }, ACTION_RUN_DURATION_MS);
    },

    setFilters: (patch, tab) => {
      const k = tab ?? filterKey(get().tab);
      set((s) => ({ filters: { ...s.filters, [k]: applyFilterPatch(s.filters[k], patch) } }));
    },
    clearFilters: (tab) => {
      const k = tab ?? filterKey(get().tab);
      set((s) => ({ filters: { ...s.filters, [k]: emptyFilters() } }));
    },

    setPanelOpen: (panelOpen) => set({ panelOpen }),
    setGridRail: (gridRail) => set((s) => ({ gridRail, panelOpen: s.gridRail === gridRail ? !s.panelOpen : true })),
    setLoupeTool: (loupeTool) => set((s) => ({ loupeTool, panelOpen: s.loupeTool === loupeTool ? !s.panelOpen : true })),
    setTileSize: (n) => set({ tileSize: Math.max(0, Math.min(100, n)) }),
    setBefore: (before) => set({ before }),

    copyEdits: () => {
      const s = get();
      const p = s.byId.get(s.currentId);
      const edits = { ...(s.edits[s.currentId] ?? {}) };
      set({ clipboard: { fromId: s.currentId, edits } });
      toast('Edit settings copied', p?.name);
    },
    pasteEdits: (ids) => {
      const s = get();
      if (!s.clipboard) return toast('Copy edit settings first (⌘C)');
      const targets = ids.filter((id) => id !== s.clipboard!.fromId);
      if (!targets.length) return toast('Select other photos to paste to');
      const keys = new Set(Object.keys(s.clipboard.edits).filter((k) => k.startsWith('edit:') || k.startsWith('crop:')));
      targets.forEach((id) => Object.keys(s.edits[id] ?? {}).forEach((k) => k.startsWith('edit:') && keys.add(k)));
      const effects: Effect[] = [];
      targets.forEach((id) => keys.forEach((k) => effects.push({ photoId: id, key: k, prev: s.edits[id]?.[k], next: s.clipboard!.edits[k] })));
      record({ label: 'Paste edit settings', detail: plural(targets.length, 'photo'), effects, photoId: targets[0] });
      toast(`Edit settings pasted to ${plural(targets.length, 'photo')}`);
    },

    capture: () => {
      const s = get();
      const n = s.photos.length;
      const base = generateAlbumPhotos('sample', n + 1, { stacks: false, prefix: 'IMG_' })[n];
      const photo: Photo = { ...base, id: dupId(n, 0), image: n, name: `IMG_${String(n + 1).padStart(4, '0')}.${n % 3 ? 'CR3' : 'JPG'}` };
      const photos = [...s.photos, photo];
      set({ photos, byId: new Map(photos.map((p) => [p.id, p])), currentId: photo.id, selection: [photo.id] });
      useAppStore.getState().updateAlbum(s.albumName, { captures: photos.length, photoCount: photos.length, cover: photo.thumb });
    },

    openModal: (m, value = true) => set((s) => ({ modals: { ...s.modals, [m]: value } })),
    closeModal: (m) => set((s) => ({ modals: { ...s.modals, [m]: m === 'exportFolder' || m === 'sync' ? null : false } })),
  };
});
