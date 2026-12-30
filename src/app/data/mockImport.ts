/** Mock memory cards, Finder tree and import-photo generator. Nothing touches the real disk. */
import { hash } from '../lib/hash';

export type SourceKind = 'card' | 'drive' | 'computer';

export interface MemoryCard {
  id: string;
  name: string;
  /** Display name in the Add Source menu (Finder volume style). */
  volume: string;
  count: number;
}

export const MEMORY_CARDS: MemoryCard[] = [
  { id: 'nikon', name: 'Nikon D7200', volume: 'NIKON D7200', count: 100 },
  { id: 'canon', name: 'Canon 720D', volume: 'CANON 720D', count: 50 },
  { id: 'sony', name: 'Sony A7 IV', volume: 'SANDISK', count: 67 },
];

export interface ImportPhoto {
  id: string;
  sourceId: string;
  /** Folder path inside the source, e.g. "DCIM/100NIKON". */
  folder: string;
  name: string;
  ext: 'NEF' | 'CR3' | 'ARW' | 'JPG' | 'TIFF';
  kind: 'raw' | 'jpeg';
  thumb: string;
  /** Minutes since 3 Oct 2026 00:00 (for sorting + display). */
  capturedAt: number;
  sizeMb: number;
  lockedInCamera: boolean;
}

export interface FinderItem {
  name: string;
  kind: 'folder' | 'image' | 'document';
  /** Path, e.g. "/Volumes/NIKON D7200/DCIM". */
  path: string;
}

export const FINDER_FAVORITES = ['Desktop', 'Documents', 'Downloads', 'Pictures'];
export const FINDER_LOCATIONS = ['Macintosh HD', 'NIKON D7200', 'CANON 720D', 'SANDISK', 'Photo SSD'];

const FIXED: Record<string, FinderItem[]> = {
  Pictures: [
    { name: 'Client Preview', kind: 'folder', path: '~/Pictures/Client Preview' },
    { name: 'Exports', kind: 'folder', path: '~/Pictures/Exports' },
    { name: 'Smith Wedding', kind: 'folder', path: '~/Pictures/Smith Wedding' },
    { name: 'Shot list.pdf', kind: 'document', path: '~/Pictures/Shot list.pdf' },
  ],
  'NIKON D7200': [{ name: 'DCIM', kind: 'folder', path: '/Volumes/NIKON D7200/DCIM' }],
  'CANON 720D': [{ name: 'DCIM', kind: 'folder', path: '/Volumes/CANON 720D/DCIM' }],
  SANDISK: [{ name: 'DCIM', kind: 'folder', path: '/Volumes/SANDISK/DCIM' }],
};

/** Contents of a Finder location. Unknown folders get 10–19 generated photos (stable). */
export function finderList(path: string): FinderItem[] {
  const key = path.split('/').filter(Boolean).pop() ?? path;
  if (FIXED[key]) return FIXED[key];
  const n = 10 + (hash(path) % 10);
  return Array.from({ length: n }, (_, i) => {
    const jpg = hash(`${path}:${i}`) % 4 === 0;
    const name = `DSC_${String(4100 + i * 3).padStart(4, '0')}.${jpg ? 'JPG' : 'NEF'}`;
    return { name, kind: 'image' as const, path: `${path}/${name}` };
  });
}

/** Generate `count` photos for a source with a folder tree. */
export function generateImportPhotos(sourceId: string, count: number, opts: { root?: string; ext?: ImportPhoto['ext']; folders?: string[] } = {}): ImportPhoto[] {
  const folders = opts.folders ?? [`${opts.root ?? 'DCIM'}/100NIKON`, `${opts.root ?? 'DCIM'}/101NIKON`];
  return Array.from({ length: count }, (_, i) => {
    const h = hash(`${sourceId}:${i}`);
    const jpeg = h % 4 === 0;
    const ext = jpeg ? 'JPG' : opts.ext ?? 'NEF';
    const day = i < count * 0.6 ? 0 : 1;
    return {
      id: `${sourceId}:${i}`,
      sourceId,
      folder: folders[Math.min(folders.length - 1, Math.floor((i / count) * folders.length))],
      name: `DSC_${String(1000 + i).padStart(4, '0')}.${ext}`,
      ext,
      kind: jpeg ? 'jpeg' : 'raw',
      thumb: `https://picsum.photos/seed/imp-${sourceId}-${i % 40}/360/240`,
      capturedAt: day * 1440 + 600 + i * 2 + (h % 2),
      sizeMb: jpeg ? 6 + (h % 60) / 10 : 22 + (h % 90) / 10,
      lockedInCamera: h % 4 === 1,
    };
  });
}

export const formatCaptureTime = (m: number) => {
  const day = m >= 1440 ? 4 : 3;
  const mins = m % 1440;
  const h24 = Math.floor(mins / 60);
  const h = h24 % 12 || 12;
  return `${day} Oct, ${h}:${String(mins % 60).padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`;
};
export const formatCaptureDate = (m: number) => (m >= 1440 ? 'Sun, Oct 4, 2026' : 'Sat, Oct 3, 2026');

export const WORKING_DIRS = ['~/Pictures/Client Preview', '~/Pictures/Aftershoot', '/Volumes/Photo SSD/Clients', '~/Desktop/Imports'];
