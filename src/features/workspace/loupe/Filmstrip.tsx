/**
 * Album filmstrip under the Loupe / Survey canvas. Shows the visible (filtered) tiles.
 * Click selects, ⌘/Ctrl-click toggles (multi-select for Sync), ⇧-click selects a range.
 */
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { c, PhotoTile, ratingSurface, t } from '../../../design-system';
import { editFilter } from '../../../app/lib/editFilter';
import type { Photo } from '../../../app/data/photos';
import { useRatingOf, useVisiblePhotos } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { PhotoContextMenu } from '../grid/PhotoContextMenu';

export interface FilmstripProps {
  /** Override click handling (Survey). Return true when handled. */
  onTileClick?: (p: Photo, e: React.MouseEvent) => boolean | void;
  /** Soft outline for tiles in a set (Survey members). */
  isMarked?: (p: Photo) => boolean;
}

export function Filmstrip({ onTileClick, isMarked }: FilmstripProps) {
  const theme = useTheme();
  const xs = useMediaQuery(theme.breakpoints.down('sm'));
  const { tiles, ids, stacked } = useVisiblePhotos();
  const current = useWorkspaceStore((s) => s.byId.get(s.currentId));
  const selection = useWorkspaceStore((s) => s.selection);
  const edits = useWorkspaceStore((s) => s.edits);
  const before = useWorkspaceStore((s) => s.before);
  const select = useWorkspaceStore((s) => s.select);
  const ratingOf = useRatingOf();
  const [menu, setMenu] = useState<{ pos: { top: number; left: number }; ids: number[] } | null>(null);
  const strip = useRef<HTMLDivElement>(null);

  const isCurrent = (p: Photo) => (stacked ? p.image === current?.image : p.id === current?.id);

  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>('[data-current="true"]');
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [current?.id]);

  const h = xs ? 72 : 108;
  return (
    <Box
      ref={strip}
      role="grid"
      aria-label="Filmstrip"
      sx={{
        height: h, flexShrink: 0, display: 'flex', alignItems: 'center', gap: '2px', px: '4px',
        overflowX: 'auto', overflowY: 'hidden', bgcolor: c('c-appbar-surface'),
        borderTop: `var(--ui-stroke-2) solid ${c('c-divider')}`, scrollbarWidth: 'thin',
      }}
    >
      {tiles.map((p) => {
        const cur = isCurrent(p);
        const sel = selection.includes(p.id);
        const r = ratingOf(p);
        return (
          <Box
            key={p.id}
            data-current={cur}
            sx={{
              height: h - 12, aspectRatio: '1.5', flexShrink: 0, position: 'relative', borderRadius: 'var(--ui-rounded-sm)', overflow: 'hidden',
              outline: isMarked?.(p) ? `var(--ui-stroke-4) solid ${t('ui-surface-transparent--overlay1')}` : 'none',
              outlineOffset: -2,
            }}
          >
            <PhotoTile
              dense
              src={p.thumb}
              name={p.name}
              aspect={1.5}
              selection={cur ? 'current' : sel ? 'selected' : 'none'}
              filter={before ? undefined : editFilter(edits[p.id])}
              onClick={(e) => {
                if (onTileClick?.(p, e)) return;
                select(p.id, e.metaKey || e.ctrlKey ? 'toggle' : e.shiftKey ? 'range' : 'only', ids);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                const inSel = selection.includes(p.id);
                if (!inSel) select(p.id, 'only');
                setMenu({ pos: { top: e.clientY, left: e.clientX }, ids: inSel ? selection : [p.id] });
              }}
            />
            {r > 0 && <Box sx={{ position: 'absolute', left: '50%', bottom: 3, width: 20, height: 3, ml: '-10px', borderRadius: 2, bgcolor: ratingSurface(r) }} />}
            {stacked && p.stackSize > 1 && (
              <Box sx={{ position: 'absolute', top: 3, right: 3, px: '4px', borderRadius: 'var(--ui-rounded-sm)', bgcolor: t('ui-surface-transparent--tag'), color: t('ui-type-1'), fontSize: 10, lineHeight: '14px' }}>
                {p.stackSize}
              </Box>
            )}
          </Box>
        );
      })}
      <PhotoContextMenu position={menu?.pos ?? null} photoIds={menu?.ids ?? []} surface="filmstrip" onClose={() => setMenu(null)} />
    </Box>
  );
}
