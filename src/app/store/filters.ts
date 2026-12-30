/**
 * Photo filters — pure logic shared by Grid, Loupe filmstrip and Survey.
 *
 * Rules (from the handover):
 *  1. Options inside one filter are OR; different filters are AND.
 *  2. "Your picks" (picked, ratings, tags) and AI Cull Filters are mutually exclusive:
 *     ticking one side clears the other (see applyFilterPatch).
 *  3. Before a cull has run, Cull Filters are ignored.
 */
import type { Rating } from '../../design-system';
import type { Photo, Verdict } from '../data/photos';

export type ImageStatus = 'unmodified' | 'edited' | 'retouched' | 'distractionRemoved';

export interface FilterSet {
  picked: boolean;
  rejected: boolean;
  ratings: Rating[];
  /** Colour tags are the same value as ratings (Green 5 … Purple 1, None 0). */
  tags: Rating[];
  people: number[];
  peopleMode: 'any' | 'all';
  cull: Verdict[];
  status: ImageStatus[];
  more: {
    fileType: ('RAW' | 'JPEG')[];
    orientation: ('landscape' | 'portrait')[];
    duplicates: ('with' | 'without')[];
    faces: ('with' | 'without')[];
    camera: string[];
  };
}

export const emptyFilters = (): FilterSet => ({
  picked: false,
  rejected: false,
  ratings: [],
  tags: [],
  people: [],
  peopleMode: 'any',
  cull: [],
  status: [],
  more: { fileType: [], orientation: [], duplicates: [], faces: [], camera: [] },
});

/** CULL opens with Highlights + Selected ticked. */
export const defaultCullFilters = (): FilterSet => ({ ...emptyFilters(), cull: ['highlights', 'selected'] });

/** Merge a patch, enforcing the "your picks vs AI picks" exclusivity rule. */
export function applyFilterPatch(f: FilterSet, patch: Partial<FilterSet>): FilterSet {
  const next = { ...f, ...patch, more: { ...f.more, ...(patch.more ?? {}) } };
  const touchesMine = ('picked' in patch && patch.picked) || (patch.ratings?.length ?? 0) > 0 || (patch.tags?.length ?? 0) > 0;
  const touchesAi = (patch.cull?.length ?? 0) > 0;
  if (touchesMine) next.cull = [];
  if (touchesAi) {
    next.picked = false;
    next.ratings = [];
    next.tags = [];
  }
  return next;
}

export interface PhotoContext {
  rating: (p: Photo) => Rating;
  flagged: (p: Photo) => boolean;
  status: (p: Photo) => ImageStatus[];
  cullComplete: boolean;
}

export function photoPasses(p: Photo, f: FilterSet, ctx: PhotoContext, ignore: Partial<Record<keyof FilterSet, boolean>> = {}) {
  if (!ignore.picked && f.picked && !ctx.flagged(p)) return false;
  if (!ignore.rejected && f.rejected && ctx.flagged(p)) return false;
  if (!ignore.ratings && f.ratings.length && !f.ratings.includes(ctx.rating(p))) return false;
  if (!ignore.tags && f.tags.length && !f.tags.includes(ctx.rating(p))) return false;
  if (!ignore.people && f.people.length) {
    const has = f.peopleMode === 'all' ? f.people.every((x) => p.people.includes(x)) : f.people.some((x) => p.people.includes(x));
    if (!has) return false;
  }
  if (!ignore.cull && ctx.cullComplete && f.cull.length && !f.cull.includes(p.verdict)) return false;
  if (!ignore.status && f.status.length) {
    const s = ctx.status(p);
    if (!f.status.some((x) => s.includes(x))) return false;
  }
  const m = f.more;
  if (m.fileType.length && !m.fileType.includes(p.fileType)) return false;
  if (m.orientation.length && !m.orientation.includes(p.portrait ? 'portrait' : 'landscape')) return false;
  if (m.duplicates.length && !m.duplicates.includes(p.stackSize > 1 ? 'with' : 'without')) return false;
  if (m.faces.length && !m.faces.includes(p.faces.length ? 'with' : 'without')) return false;
  if (m.camera.length && !m.camera.includes(p.camera)) return false;
  return true;
}

export const activeFilterCount = (f: FilterSet) =>
  (f.picked ? 1 : 0) + (f.rejected ? 1 : 0) + f.ratings.length + f.tags.length + f.people.length + f.cull.length + f.status.length +
  Object.values(f.more).reduce((n, a) => n + a.length, 0);
