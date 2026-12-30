/** Derived workspace state as hooks. Use these instead of re-implementing filter/rating rules. */
import { useMemo } from 'react';
import type { Rating } from '../../design-system';
import type { Photo } from '../data/photos';
import { photoPasses, type FilterSet, type PhotoContext } from './filters';
import { filterKey, statusOf, useWorkspaceStore } from './useWorkspaceStore';

/** Rating shown for a photo: manual rating, else AI rating once a cull is complete, else 0. */
export function useRatingOf() {
  const ratings = useWorkspaceStore((s) => s.ratings);
  const cullDone = useWorkspaceStore((s) => s.cull.status === 'complete');
  return useMemo(() => (p: Photo): Rating => ratings[p.id] ?? (cullDone ? p.aiRating : 0), [ratings, cullDone]);
}

export function usePhotoContext(): PhotoContext {
  const rating = useRatingOf();
  const flagged = useWorkspaceStore((s) => s.flagged);
  const edits = useWorkspaceStore((s) => s.edits);
  const cullComplete = useWorkspaceStore((s) => s.cull.status === 'complete');
  return useMemo(
    () => ({ rating, flagged: (p: Photo) => !!flagged[p.id], status: (p: Photo) => statusOf(edits[p.id]), cullComplete }),
    [rating, flagged, edits, cullComplete],
  );
}

/** Whether duplicates collapse into one tile per image (CULL, cull complete, a Cull Filter ticked). */
export function useStacked() {
  return useWorkspaceStore((s) => s.tab === 'cull' && s.cull.status === 'complete' && s.filters.cull.cull.length > 0);
}

export function useActiveFilters(): FilterSet {
  return useWorkspaceStore((s) => s.filters[filterKey(s.tab)]);
}

/**
 * The tiles to show (Grid, filmstrip, Survey navigation).
 * Stacked: one tile per image (the stack's first photo), shown if ANY photo of the stack passes.
 */
export function useVisiblePhotos() {
  const photos = useWorkspaceStore((s) => s.photos);
  const filters = useActiveFilters();
  const ctx = usePhotoContext();
  const stacked = useStacked();
  return useMemo(() => {
    let tiles: Photo[];
    if (stacked) {
      const passing = new Set<number>();
      for (const p of photos) if (photoPasses(p, filters, ctx)) passing.add(p.image);
      tiles = photos.filter((p) => p.dup === 0 && passing.has(p.image));
    } else {
      tiles = photos.filter((p) => photoPasses(p, filters, ctx));
    }
    return { tiles, ids: tiles.map((p) => p.id), stacked, total: photos.length };
  }, [photos, filters, ctx, stacked]);
}

/** Count of tiles that WOULD show if only this extra patch were applied (menu counts). */
export function useFilterCounter() {
  const photos = useWorkspaceStore((s) => s.photos);
  const filters = useActiveFilters();
  const ctx = usePhotoContext();
  return useMemo(
    () => (patch: Partial<FilterSet>, ignore: Partial<Record<keyof FilterSet, boolean>>) => {
      const f = { ...filters, ...patch };
      return photos.filter((p) => photoPasses(p, f, ctx, ignore)).length;
    },
    [photos, filters, ctx],
  );
}

/** The duplicate stack of a photo. */
export function useStackOf(photo: Photo | undefined) {
  const photos = useWorkspaceStore((s) => s.photos);
  return useMemo(() => (photo ? photos.filter((p) => p.image === photo.image) : []), [photos, photo]);
}

export function useCurrentPhoto() {
  return useWorkspaceStore((s) => s.byId.get(s.currentId));
}
