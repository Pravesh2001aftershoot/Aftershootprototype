/**
 * App-wide store: current screen, album library, open album, toast and
 * the dialogs that can open over any screen (New Album, One Click, Tether setup).
 */
import { create } from 'zustand';
import { BUNDLED_ALBUMS, type Album, type Genre } from '../data/albums';

export type Screen = 'home' | 'copy' | 'album';
export type Section = 'cull' | 'edit' | 'retouch';

export interface ToastState {
  id: number;
  message: string;
  detail?: string;
  actionLabel?: string;
  actionShortcut?: string;
  onAction?: () => void;
}

interface AppState {
  screen: Screen;
  albums: Album[];
  /** Open album (screen === 'album'). */
  albumName: string | null;
  activeSection: Section;
  isAlbumNew: boolean;
  isAlbumTethered: boolean;
  /** Incremented on every open; the workspace is keyed on it, so reopening starts fresh. */
  albumSession: number;
  /** Whether the tether setup dialog has been shown in this page load. */
  tetherSetupShown: boolean;
  tetherSetupOpen: boolean;

  toast: ToastState | null;
  newAlbum: { open: boolean; addTo: string | null };
  oneClick: { open: boolean; genre: Genre };

  showToast: (t: Omit<ToastState, 'id'> | string) => void;
  hideToast: () => void;
  goHome: () => void;
  setScreen: (s: Screen) => void;
  openAlbum: (name: string, section?: Section, opts?: { isNew?: boolean }) => void;
  addAlbum: (a: Album) => void;
  updateAlbum: (name: string, patch: Partial<Album>) => void;
  openNewAlbum: (addTo?: string | null) => void;
  closeNewAlbum: () => void;
  openOneClick: (genre?: Genre) => void;
  closeOneClick: () => void;
  startTethered: (name: string) => void;
  closeTetherSetup: () => void;
}

let toastId = 0;

export const useAppStore = create<AppState>((set, get) => ({
  screen: 'home',
  albums: BUNDLED_ALBUMS,
  albumName: null,
  activeSection: 'cull',
  isAlbumNew: false,
  isAlbumTethered: false,
  albumSession: 0,
  tetherSetupShown: false,
  tetherSetupOpen: false,
  toast: null,
  newAlbum: { open: false, addTo: null },
  oneClick: { open: false, genre: 'weddings' },

  showToast: (t) => set({ toast: { id: ++toastId, ...(typeof t === 'string' ? { message: t } : t) } }),
  hideToast: () => set({ toast: null }),
  goHome: () => set({ screen: 'home', albumName: null }),
  setScreen: (screen) => set({ screen }),
  openAlbum: (name, section = 'cull', opts = {}) => {
    const album = get().albums.find((a) => a.name === name);
    set((s) => ({
      screen: 'album',
      albumName: name,
      activeSection: album?.tethered ? 'edit' : section,
      isAlbumNew: opts.isNew ?? !!album?.isNew,
      isAlbumTethered: !!album?.tethered,
      albumSession: s.albumSession + 1,
    }));
  },
  addAlbum: (a) =>
    set((s) => {
      const existing = s.albums.find((x) => x.name === a.name);
      if (existing) return { albums: s.albums.map((x) => (x.name === a.name ? { ...x, photoCount: x.photoCount + a.photoCount } : x)) };
      return { albums: [a, ...s.albums] };
    }),
  updateAlbum: (name, patch) => set((s) => ({ albums: s.albums.map((a) => (a.name === name ? { ...a, ...patch } : a)) })),
  openNewAlbum: (addTo = null) => set({ newAlbum: { open: true, addTo } }),
  closeNewAlbum: () => set((s) => ({ newAlbum: { ...s.newAlbum, open: false } })),
  openOneClick: (genre = 'weddings') => set({ oneClick: { open: true, genre } }),
  closeOneClick: () => set((s) => ({ oneClick: { ...s.oneClick, open: false } })),
  startTethered: (rawName) => {
    const name = rawName.trim() || 'Tethered Session';
    const s = get();
    if (!s.albums.some((a) => a.name === name)) {
      s.addAlbum({ name, photoCount: 0, set: 'sample', cover: '', tethered: true, captures: 0, isNew: true });
    } else {
      s.updateAlbum(name, { tethered: true });
    }
    set({ newAlbum: { open: false, addTo: null } });
    get().openAlbum(name, 'edit', { isNew: true });
    if (!get().tetherSetupShown) set({ tetherSetupShown: true, tetherSetupOpen: true });
  },
  closeTetherSetup: () => set({ tetherSetupOpen: false }),
}));
