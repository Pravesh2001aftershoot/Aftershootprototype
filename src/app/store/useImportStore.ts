/**
 * Import flow store: the import session in progress (sources, selection,
 * filters, destination, ingest progress), the Finder and Create Album dialogs,
 * and unfinished imports saved as "Continue" cards on Home.
 *
 * Nothing here is persisted and nothing touches the real disk.
 */
import { create } from 'zustand';
import type { Genre } from '../data/albums';
import {
  MEMORY_CARDS, generateImportPhotos, finderList, type FinderItem, type ImportPhoto, type MemoryCard, type SourceKind,
} from '../data/mockImport';
import { hash, plural } from '../lib/hash';
import { useAppStore, type Section } from './useAppStore';

// ── Types ────────────────────────────────────────────────────────────────
export interface ImportSource {
  id: string;
  name: string;
  kind: SourceKind;
  /** Path the source came from (Finder path or card volume). */
  path: string;
  /** Root folder of the tree ("DCIM", "Files" or the folder name). */
  root: string;
  photos: ImportPhoto[];
  ingested: boolean;
  ingestedTo?: string;
  ejected?: boolean;
  includeSubfolders: boolean;
  /** Hand-picked files: folder they came from. */
  pickedFrom?: string;
  isFiles?: boolean;
}

export type FinderMode = 'import' | 'copyFolder' | 'copyFiles' | 'addFolder' | 'addFiles';
export type SortBy = 'time' | 'name';
export type GroupBy = 'none' | 'source' | 'date';
export type Organize = 'one' | 'original' | 'date';
export type RenamePattern = 'number-text' | 'text-number' | 'date-number' | 'original-text';

export interface DestinationSettings {
  workingDir: string;
  organize: Organize;
  subfolderOn: boolean;
  subfolder: string;
  backupOn: boolean;
  backupDir: string;
  renameOn: boolean;
  renamePattern: RenamePattern;
  renameStart: string;
  renameText: string;
}

export interface Session {
  albumName: string;
  addingTo: string | null;
  isInPlace: boolean;
  sources: ImportSource[];
  /** Keys `${sourceId}::${folderPath}` of folders whose photos are hidden. */
  hidden: string[];
  selection: Set<string>;
  fileTypes: { raw: boolean; jpeg: boolean };
  sort: { by: SortBy; dir: 'asc' | 'desc' };
  groupBy: GroupBy;
  collapsed: string[];
}

export interface SavedImport {
  id: number;
  name: string;
  session: Session;
  destination: DestinationSettings;
  lastSettings: DestinationSettings | null;
  cover: string;
  count: number;
}

export interface Progress {
  done: number;
  total: number;
  then: 'add' | 'create';
}

interface ImportState {
  session: Session | null;
  viewMode: 'list' | 'grid';
  destination: DestinationSettings;
  lastSettings: DestinationSettings | null;
  editingDestination: boolean;
  shareImages: boolean;
  renameCounter: number;
  progress: Progress | null;
  savedImports: SavedImport[];
  finder: { open: boolean; mode: FinderMode; albumName: string; addTo: string | null };
  createAlbumOpen: boolean;
  /** Last photo toggled (shift-click anchor). */
  anchor: string | null;

  beginSession: (opts: { sources: ImportSource[]; isInPlace: boolean; albumName: string; addTo: string | null; select?: boolean }) => void;
  importCards: (cards: MemoryCard[], albumName: string, addTo: string | null) => void;
  setAlbumName: (name: string) => void;
  openFinder: (mode: FinderMode, opts?: { albumName?: string; addTo?: string | null }) => void;
  closeFinder: () => void;
  completeFinder: (location: string, picked: FinderItem[]) => void;
  addCard: (volume: string) => void;
  removeSource: (id: string) => void;
  ejectSource: (id: string) => void;
  setIncludeSubfolders: (id: string, on: boolean) => void;
  setFolderVisible: (sourceId: string, folder: string, visible: boolean) => void;
  togglePhoto: (id: string, shift: boolean, ordered: string[]) => void;
  setSelected: (ids: string[], on: boolean) => void;
  selectWhere: (kind: 'all' | 'none' | 'invert' | 'locked') => void;
  setFileType: (type: 'raw' | 'jpeg', on: boolean) => void;
  setSort: (s: Partial<Session['sort']>) => void;
  setGroupBy: (g: GroupBy) => void;
  setViewMode: (v: 'list' | 'grid') => void;
  toggleCollapsed: (key: string) => void;
  setDestination: (patch: Partial<DestinationSettings>) => void;
  setEditingDestination: (on: boolean) => void;
  setShareImages: (on: boolean) => void;
  runCopy: (then: 'add' | 'create') => void;
  cancelCopy: () => void;
  primaryAction: () => void;
  finishAlbum: (genre: Genre, mode: Section | 'oneclick') => void;
  closeCreateAlbum: () => void;
  leaveImport: () => void;
  resumeImport: (id: number) => void;
  parkSessionIfIdle: () => void;
}

// ── Helpers ──────────────────────────────────────────────────────────────
let sourceCounter = 0;
let savedCounter = 0;
let copyTimer: ReturnType<typeof setInterval> | null = null;

const toast = (message: string, detail?: string) => useAppStore.getState().showToast({ message, detail });

export const defaultDestination = (): DestinationSettings => ({
  workingDir: '~/Pictures/Client Preview',
  organize: 'original',
  subfolderOn: true,
  subfolder: 'Eric & Mara Wedding',
  backupOn: true,
  backupDir: '~/Pictures/Client Preview',
  renameOn: true,
  renamePattern: 'number-text',
  renameStart: '001',
  renameText: '',
});

export const RENAME_LABELS: Record<RenamePattern, string> = {
  'number-text': 'Number + Text',
  'text-number': 'Text + Number',
  'date-number': 'Date + Number',
  'original-text': 'Original + Text',
};
export const ORGANIZE_LABELS: Record<Organize, string> = { one: 'Into One Folder', original: 'By Original Folders', date: 'By Date' };

/** New file name from the rename rules. `index` is the running number offset. */
export function renameFile(d: DestinationSettings, index: number, original: string) {
  const dot = original.lastIndexOf('.');
  const base = original.slice(0, dot);
  const ext = original.slice(dot + 1);
  const width = Math.max(3, d.renameStart.length);
  const num = String((parseInt(d.renameStart || '1', 10) || 0) + index).padStart(width, '0');
  const text = d.renameText.trim().replace(/\s+/g, '-');
  const parts =
    d.renamePattern === 'number-text' ? [num, text]
      : d.renamePattern === 'text-number' ? [text, num]
        : d.renamePattern === 'date-number' ? ['20261003', num]
          : [base, text];
  return `${parts.filter(Boolean).join('_')}.${ext}`;
}

/** All folder paths of a source (root first). */
export function foldersOf(src: ImportSource): string[] {
  const set = new Set<string>([src.root]);
  for (const p of src.photos) {
    const segs = p.folder.split('/');
    for (let i = 1; i <= segs.length; i++) set.add(segs.slice(0, i).join('/'));
  }
  return [...set].sort();
}

const isUnder = (folder: string, parent: string) => folder === parent || folder.startsWith(`${parent}/`);

export function photoHidden(s: Session, src: ImportSource, p: ImportPhoto) {
  if (!src.includeSubfolders && p.folder !== src.root) return true;
  return s.hidden.some((k) => {
    const [sid, f] = k.split('::');
    return sid === src.id && isUnder(p.folder, f);
  });
}

export const typeOn = (s: Session, p: ImportPhoto) => (p.kind === 'raw' ? s.fileTypes.raw : s.fileTypes.jpeg);

/** Photos shown in the photo area (folder visibility + file-type filter), sorted. */
export function shownPhotos(s: Session): ImportPhoto[] {
  const out: ImportPhoto[] = [];
  for (const src of s.sources) for (const p of src.photos) if (!photoHidden(s, src, p) && typeOn(s, p)) out.push(p);
  const dir = s.sort.dir === 'asc' ? 1 : -1;
  return out.sort((a, b) => (s.sort.by === 'name' ? a.name.localeCompare(b.name) : a.capturedAt - b.capturedAt) * dir);
}

export function selectedShown(s: Session) {
  return shownPhotos(s).filter((p) => s.selection.has(p.id));
}

/** Selected shown photos that still need copying (pending sources, copy mode). */
export function pendingSelected(s: Session) {
  const pending = new Set(s.sources.filter((x) => !x.ingested).map((x) => x.id));
  return selectedShown(s).filter((p) => pending.has(p.sourceId));
}

function folderSource(path: string): ImportSource {
  const name = path.split('/').filter(Boolean).pop() ?? 'Folder';
  const id = `src${++sourceCounter}`;
  if (/NIKON D7200(\/DCIM)?$/.test(path)) {
    return { id, name: 'NIKON D7200', kind: 'card', path: '/Volumes/NIKON D7200', root: 'DCIM', photos: generateImportPhotos(id, 100), ingested: false, includeSubfolders: true };
  }
  const count = 14 + (hash(path) % 26);
  return {
    id, name, kind: path.startsWith('/Volumes/') ? 'drive' : 'computer', path, root: name,
    photos: generateImportPhotos(id, count, { folders: [name, `${name}/Selects`, `${name}/Old Shoot/Test`, `${name}/Edited`] }),
    ingested: false, includeSubfolders: true,
  };
}

function filesSource(location: string, files: FinderItem[]): ImportSource {
  const id = `src${++sourceCounter}`;
  const base = generateImportPhotos(id, files.length, { root: 'Files', folders: ['Files'] });
  return {
    id, name: 'Files', kind: location.startsWith('/Volumes/') ? 'drive' : 'computer', path: location, root: 'Files',
    pickedFrom: location.split('/').filter(Boolean).pop(), isFiles: true, includeSubfolders: true, ingested: false,
    photos: files.map((f, i) => {
      const ext = (f.name.split('.').pop() ?? 'NEF').toUpperCase() as ImportPhoto['ext'];
      return { ...base[i], id: f.path, name: f.name, ext, kind: ext === 'JPG' || ext === 'TIFF' ? 'jpeg' : 'raw' };
    }),
  };
}

function cardSource(card: MemoryCard, name = card.name): ImportSource {
  const id = `src${++sourceCounter}`;
  return { id, name, kind: 'card', path: `/Volumes/${card.volume}`, root: 'DCIM', photos: generateImportPhotos(id, card.count), ingested: false, includeSubfolders: true };
}

const newSession = (sources: ImportSource[], isInPlace: boolean, albumName: string, addingTo: string | null): Session => ({
  albumName, addingTo, isInPlace, sources, hidden: [],
  selection: new Set(sources.flatMap((s) => s.photos.map((p) => p.id))),
  fileTypes: { raw: true, jpeg: true },
  sort: { by: 'time', dir: 'asc' },
  groupBy: 'source',
  collapsed: [],
});

function uniqueName(name: string) {
  const taken = new Set([...useAppStore.getState().albums.map((a) => a.name), ...useImportStore.getState().savedImports.map((s) => s.name)]);
  if (!taken.has(name)) return name;
  let n = 2;
  while (taken.has(`${name} ${n}`)) n++;
  return `${name} ${n}`;
}

// ── Store ────────────────────────────────────────────────────────────────
export const useImportStore = create<ImportState>((set, get) => {
  const patchSession = (fn: (s: Session) => Partial<Session>) => {
    const s = get().session;
    if (s) set({ session: { ...s, ...fn(s) } });
  };

  /** Commit the current session's selection into an existing album and reopen it. */
  const commitAdd = () => {
    const s = get().session;
    if (!s?.addingTo) return;
    const n = selectedShown(s).length;
    const app = useAppStore.getState();
    const album = app.albums.find((a) => a.name === s.addingTo);
    app.updateAlbum(s.addingTo, { photoCount: (album?.photoCount ?? 0) + n });
    set({ session: null, createAlbumOpen: false, anchor: null });
    app.openAlbum(s.addingTo, app.activeSection);
    app.showToast(`Added ${plural(n, 'photo')} to ${s.addingTo}`);
  };

  const saveAsContinue = () => {
    const st = get();
    const s = st.session;
    if (!s) return;
    const sel = selectedShown(s);
    const anyIngested = s.sources.some((x) => x.ingested);
    if (!sel.length && !anyIngested) {
      set({ session: null });
      return;
    }
    const name = uniqueName(s.albumName || 'Untitled Album');
    set({
      session: null,
      createAlbumOpen: false,
      savedImports: [
        { id: ++savedCounter, name, session: { ...s, albumName: name }, destination: st.destination, lastSettings: st.lastSettings, cover: sel[0]?.thumb ?? s.sources[0]?.photos[0]?.thumb ?? '', count: sel.length },
        ...st.savedImports,
      ],
    });
  };

  const markCopied = () => {
    const st = get();
    const s = st.session;
    if (!s) return 0;
    const d = st.destination;
    let counter = st.renameCounter;
    let copied = 0;
    const dest = `${d.workingDir}${d.subfolderOn && d.subfolder ? `/${d.subfolder}` : ''}`;
    const sources = s.sources
      .map((src) => {
        if (src.ingested) return src;
        const keep = src.photos.filter((p) => s.selection.has(p.id) && typeOn(s, p) && !photoHidden(s, src, p));
        if (!keep.length) return null;
        copied += keep.length;
        const photos = d.renameOn ? keep.map((p) => ({ ...p, name: renameFile(d, counter++, p.name) })) : keep;
        return { ...src, photos, ingested: true, ingestedTo: dest };
      })
      .filter((x): x is ImportSource => !!x);
    set({ session: { ...s, sources }, renameCounter: counter, lastSettings: { ...d }, editingDestination: false });
    return copied;
  };

  return {
    session: null,
    viewMode: 'list',
    destination: defaultDestination(),
    lastSettings: null,
    editingDestination: true,
    shareImages: true,
    renameCounter: 0,
    progress: null,
    savedImports: [],
    finder: { open: false, mode: 'import', albumName: '', addTo: null },
    createAlbumOpen: false,
    anchor: null,

    beginSession: ({ sources, isInPlace, albumName, addTo }) => {
      set((st) => ({
        session: newSession(sources, isInPlace, albumName, addTo),
        destination: { ...st.destination, renameStart: '001' },
        renameCounter: 0,
        lastSettings: null,
        editingDestination: true,
        anchor: null,
        viewMode: isInPlace ? 'grid' : st.viewMode,
      }));
      useAppStore.getState().closeNewAlbum();
      useAppStore.getState().setScreen('copy');
    },

    importCards: (cards, albumName, addTo) => {
      get().beginSession({ sources: cards.map((c) => cardSource(c)), isInPlace: false, albumName, addTo });
    },

    setAlbumName: (albumName) => patchSession(() => ({ albumName })),

    openFinder: (mode, opts = {}) =>
      set((st) => ({ finder: { open: true, mode, albumName: opts.albumName ?? st.finder.albumName, addTo: opts.addTo ?? (mode.startsWith('add') ? st.session?.addingTo ?? null : null) } })),
    closeFinder: () => set((st) => ({ finder: { ...st.finder, open: false } })),

    completeFinder: (location, picked) => {
      const st = get();
      const { mode, albumName, addTo } = st.finder;
      const folders = picked.filter((p) => p.kind === 'folder');
      const files = picked.filter((p) => p.kind === 'image');
      set({ finder: { ...st.finder, open: false } });
      const name = albumName.trim() || 'Untitled Album';

      if (mode === 'import') {
        if (!picked.length) {
          get().beginSession({ sources: [folderSource(location)], isInPlace: true, albumName: name, addTo });
          return;
        }
        if (!folders.length) {
          // Photos only → in-place session, straight to Create Album (or into the album when adding).
          set({ session: newSession([filesSource(location, files)], true, name, addTo), anchor: null });
          useAppStore.getState().closeNewAlbum();
          if (addTo) commitAdd();
          else set({ createAlbumOpen: true });
          return;
        }
        const sources = folders.map((f) => folderSource(f.path));
        if (files.length) sources.push(filesSource(location, files));
        get().beginSession({ sources, isInPlace: true, albumName: name, addTo });
        return;
      }
      if (mode === 'copyFolder') {
        get().beginSession({ sources: [folderSource(folders[0]?.path ?? location)], isInPlace: false, albumName: name, addTo });
        return;
      }
      if (mode === 'copyFiles') {
        get().beginSession({ sources: [filesSource(location, files)], isInPlace: false, albumName: name, addTo });
        return;
      }
      // addFolder / addFiles join the current session, with duplicate checks.
      const s = get().session;
      if (!s) return;
      if (mode === 'addFolder') {
        const src = folderSource(folders[0]?.path ?? location);
        if (s.sources.some((x) => x.name.toLowerCase() === src.name.toLowerCase())) return toast(`${src.name} is already a source`);
        patchSession((x) => ({ sources: [...x.sources, src], selection: new Set([...x.selection, ...src.photos.map((p) => p.id)]) }));
        return toast(`Added ${src.name} · ${plural(src.photos.length, 'photo')}`);
      }
      const existing = new Set(s.sources.flatMap((x) => x.photos.map((p) => p.id)));
      const fresh = files.filter((f) => !existing.has(f.path));
      const skipped = files.length - fresh.length;
      if (!fresh.length) return toast(files.length === 1 ? 'That photo is already a source' : 'Those photos are already sources');
      const src = filesSource(location, fresh);
      patchSession((x) => ({ sources: [...x.sources, src], selection: new Set([...x.selection, ...src.photos.map((p) => p.id)]) }));
      toast(`Added ${plural(fresh.length, 'file')} from ${src.pickedFrom} · ${plural(fresh.length, 'photo')}${skipped ? ` · ${skipped} already added` : ''}`);
    },

    addCard: (volume) => {
      const s = get().session;
      const card = MEMORY_CARDS.find((c) => c.volume === volume);
      if (!s || !card) return;
      if (s.sources.some((x) => x.name.toLowerCase() === volume.toLowerCase())) return toast(`${volume} is already a source`);
      const src = cardSource(card, volume);
      // An emptied in-place import becomes a copy session.
      const isInPlace = s.sources.length ? s.isInPlace : false;
      patchSession((x) => ({ isInPlace, sources: [...x.sources, src], selection: new Set([...x.selection, ...src.photos.map((p) => p.id)]) }));
      toast(`Added ${volume} · ${plural(src.photos.length, 'photo')}`);
    },

    removeSource: (id) => {
      const s = get().session;
      const src = s?.sources.find((x) => x.id === id);
      if (!s || !src) return;
      patchSession((x) => ({ sources: x.sources.filter((y) => y.id !== id) }));
      toast(`Removed ${src.name}`);
    },

    ejectSource: (id) => {
      const src = get().session?.sources.find((x) => x.id === id);
      patchSession((x) => ({ sources: x.sources.map((y) => (y.id === id ? { ...y, ejected: true } : y)) }));
      if (src) toast(`${src.name} ejected. Safe to remove.`);
    },

    setIncludeSubfolders: (id, on) => patchSession((x) => ({ sources: x.sources.map((y) => (y.id === id ? { ...y, includeSubfolders: on } : y)) })),

    setFolderVisible: (sourceId, folder, visible) =>
      patchSession((x) => {
        const src = x.sources.find((y) => y.id === sourceId);
        const inFolder = src?.photos.filter((p) => isUnder(p.folder, folder)).map((p) => p.id) ?? [];
        const others = x.hidden.filter((k) => {
          const [sid, f] = k.split('::');
          return !(sid === sourceId && isUnder(f, folder));
        });
        const selection = new Set(x.selection);
        inFolder.forEach((id) => (visible ? selection.add(id) : selection.delete(id)));
        return { hidden: visible ? others : [...others, `${sourceId}::${folder}`], selection };
      }),

    togglePhoto: (id, shift, ordered) => {
      const st = get();
      const s = st.session;
      if (!s) return;
      const on = !s.selection.has(id);
      const selection = new Set(s.selection);
      const a = st.anchor ? ordered.indexOf(st.anchor) : -1;
      const b = ordered.indexOf(id);
      if (shift && a >= 0 && b >= 0) {
        const [lo, hi] = a < b ? [a, b] : [b, a];
        ordered.slice(lo, hi + 1).forEach((x) => (on ? selection.add(x) : selection.delete(x)));
      } else if (on) selection.add(id);
      else selection.delete(id);
      set({ session: { ...s, selection }, anchor: id });
    },

    setSelected: (ids, on) =>
      patchSession((x) => {
        const selection = new Set(x.selection);
        ids.forEach((id) => (on ? selection.add(id) : selection.delete(id)));
        return { selection };
      }),

    selectWhere: (kind) =>
      patchSession((x) => {
        const shown = shownPhotos(x);
        const selection = new Set(x.selection);
        shown.forEach((p) => {
          const v = kind === 'all' ? true : kind === 'none' ? false : kind === 'invert' ? !x.selection.has(p.id) : p.lockedInCamera;
          if (v) selection.add(p.id);
          else selection.delete(p.id);
        });
        return { selection };
      }),

    setFileType: (type, on) => {
      const s = get().session;
      if (!s) return;
      const next = { ...s.fileTypes, [type]: on };
      if (!next.raw && !next.jpeg) return toast('Keep at least one file type');
      patchSession(() => ({ fileTypes: next }));
    },

    setSort: (sort) => patchSession((x) => ({ sort: { ...x.sort, ...sort } })),
    setGroupBy: (groupBy) => patchSession(() => ({ groupBy })),
    setViewMode: (viewMode) => {
      set({ viewMode });
      if (viewMode === 'list') patchSession((x) => (x.groupBy === 'none' ? { groupBy: 'source' } : {}));
    },
    toggleCollapsed: (key) => patchSession((x) => ({ collapsed: x.collapsed.includes(key) ? x.collapsed.filter((k) => k !== key) : [...x.collapsed, key] })),

    setDestination: (patch) => set((st) => ({ destination: { ...st.destination, ...patch } })),
    setEditingDestination: (editingDestination) => set({ editingDestination }),
    setShareImages: (shareImages) => set({ shareImages }),

    runCopy: (then) => {
      const s = get().session;
      if (!s || get().progress) return;
      const total = pendingSelected(s).length;
      if (!total) {
        if (then === 'create') get().primaryAction();
        return;
      }
      set({ progress: { done: 0, total, then } });
      const step = Math.max(1, Math.ceil(total / 45));
      copyTimer = setInterval(() => {
        const p = get().progress;
        if (!p) return;
        const done = Math.min(p.total, p.done + step);
        set({ progress: { ...p, done } });
        if (done >= p.total) {
          if (copyTimer) clearInterval(copyTimer);
          copyTimer = null;
          setTimeout(() => {
            if (!get().progress) return;
            const copied = markCopied();
            set({ progress: null });
            const app = useAppStore.getState();
            const onImport = app.screen === 'copy';
            if (then === 'add') {
              if (onImport) toast(`${plural(copied, 'photo')} ingested`);
              else saveAsContinue();
              return;
            }
            const sess = get().session;
            if (sess?.addingTo) commitAdd();
            else set({ createAlbumOpen: true });
          }, 350);
        }
      }, 60);
    },

    cancelCopy: () => {
      if (copyTimer) clearInterval(copyTimer);
      copyTimer = null;
      set({ progress: null });
      toast('Ingest cancelled');
    },

    primaryAction: () => {
      const s = get().session;
      if (!s) return;
      if (!s.isInPlace && pendingSelected(s).length) return get().runCopy('create');
      if (!selectedShown(s).length) return;
      if (s.addingTo) commitAdd();
      else set({ createAlbumOpen: true });
    },

    finishAlbum: (genre, mode) => {
      const s = get().session;
      if (!s) return;
      const sel = selectedShown(s);
      const name = s.albumName.trim() || 'Untitled Album';
      const section: Section = mode === 'oneclick' ? 'cull' : mode;
      const app = useAppStore.getState();
      app.addAlbum({ name, photoCount: sel.length, set: 'sample', cover: sel[0]?.thumb ?? '', isNew: true, section });
      set({ session: null, createAlbumOpen: false, anchor: null });
      app.openAlbum(name, section, { isNew: true });
      app.showToast('Album created');
      if (mode === 'oneclick') app.openOneClick(genre);
    },

    closeCreateAlbum: () => set({ createAlbumOpen: false }),

    leaveImport: () => {
      const st = get();
      const app = useAppStore.getState();
      if (st.progress) {
        app.goHome();
        return;
      }
      if (st.session?.addingTo) {
        const n = selectedShown(st.session).length;
        const album = app.albums.find((a) => a.name === st.session!.addingTo);
        app.updateAlbum(st.session.addingTo, { photoCount: (album?.photoCount ?? 0) + n });
        set({ session: null });
      } else saveAsContinue();
      app.goHome();
    },

    resumeImport: (id) => {
      const st = get();
      if (st.progress) return;
      const saved = st.savedImports.find((x) => x.id === id);
      if (!saved) return;
      if (st.session) saveAsContinue();
      set((x) => ({
        session: saved.session,
        destination: saved.destination,
        lastSettings: saved.lastSettings,
        editingDestination: !saved.lastSettings,
        savedImports: x.savedImports.filter((y) => y.id !== id),
        anchor: null,
      }));
      useAppStore.getState().setScreen('copy');
    },

    /** A session left without a card (e.g. Create Album closed on Home) becomes a Continue card. */
    parkSessionIfIdle: () => {
      const st = get();
      if (st.session && !st.progress && useAppStore.getState().screen !== 'copy') saveAsContinue();
    },
  };
});

export { finderList };
