import { Box, ButtonBase, useMediaQuery, useTheme, type PopoverPosition } from '@mui/material';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  c, EmptyState, Icon, PhotoTile, radius, RatingChip, space, t, Tag, textStyle, Tooltip, type Rating, type TileSelection,
} from '../../../design-system';
import { editFilter } from '../../../app/lib/editFilter';
import type { Photo } from '../../../app/data/photos';
import { useRatingOf, useVisiblePhotos } from '../../../app/store/selectors';
import { statusOf, useWorkspaceStore, zoomToCols, type Edits } from '../../../app/store/useWorkspaceStore';
import { useAppStore } from '../../../app/store/useAppStore';
import { PhotoContextMenu } from './PhotoContextMenu';

interface TileProps {
  photo: Photo;
  selection: TileSelection;
  rating: Rating;
  flagged: boolean;
  highlighted: boolean;
  edits: Edits | undefined;
  showStack: boolean;
  showStatus: boolean;
  before: boolean;
  onTileClick: (p: Photo, e: React.MouseEvent) => void;
  onTileDouble: (p: Photo) => void;
  onTileMenu: (p: Photo, e: React.MouseEvent) => void;
  onRate: (p: Photo, r: Rating) => void;
}

const GridTile = memo(function GridTile({
  photo, selection, rating, flagged, highlighted, edits, showStack, showStatus, before, onTileClick, onTileDouble, onTileMenu, onRate,
}: TileProps) {
  const status = showStatus ? statusOf(edits) : [];
  return (
    <Box data-photo-id={photo.id}>
      <PhotoTile
        src={photo.thumb}
        name={photo.name}
        selection={selection}
        filter={before ? undefined : editFilter(edits)}
        onClick={(e) => onTileClick(photo, e)}
        onDoubleClick={() => onTileDouble(photo)}
        onContextMenu={(e) => onTileMenu(photo, e)}
        headerEnd={
          <>
            {showStack && photo.stackSize > 1 && (
              <Tooltip title={`${photo.stackSize} duplicates`}>
                <span><Tag backgroundStyle="color" size="xs" prefixIcon="stack">{photo.stackSize}</Tag></span>
              </Tooltip>
            )}
            {status.includes('edited') && (
              <Tooltip title="Edited"><span style={{ display: 'inline-flex', color: t('ui-type-2') }}><Icon name="palette" size="m" /></span></Tooltip>
            )}
            {status.includes('retouched') && (
              <Tooltip title="Retouched"><span style={{ display: 'inline-flex', color: t('ui-type-2') }}><Icon name="bandaids" size="m" /></span></Tooltip>
            )}
          </>
        }
        overlay={
          before ? (
            <Box sx={{ position: 'absolute', top: space(6), left: '50%', transform: 'translateX(-50%)', px: space(8), height: 20, display: 'flex', alignItems: 'center', borderRadius: radius('full'), bgcolor: t('ui-surface-transparent--tag'), color: t('ui-type-1'), ...textStyle('11-m') }}>
              Before
            </Box>
          ) : null
        }
        footer={
          <>
            <Icon name="star-four" size="m" filled={highlighted} color={highlighted ? t('ui-type-0') : t('ui-type-4')} aria-label={highlighted ? 'Highlighted' : undefined} />
            <RatingChip value={rating} onChange={(r) => onRate(photo, r)} />
            <Icon name="flag" size="m" filled={flagged} color={flagged ? t('ui-type-0') : t('ui-type-4')} />
          </>
        }
      />
    </Box>
  );
});

/** Album grid. Not virtualised; relies on content-visibility:auto in PhotoTile. */
export function GridView() {
  const theme = useTheme();
  const xs = useMediaQuery(theme.breakpoints.down('sm'));
  const sm = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const { tiles, ids, stacked } = useVisiblePhotos();
  const ratingOf = useRatingOf();
  const s = useWorkspaceStore();
  const mounted = useRef(Date.now());
  const scroller = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<{ pos: PopoverPosition; ids: number[] } | null>(null);
  const cols = xs ? 2 : sm ? 3 : zoomToCols(s.tileSize);
  const selected = new Set(s.selection);
  const isTethered = useAppStore((x) => x.isAlbumTethered);
  const tethered = isTethered && s.photos.length === 0;

  // Keep the current tile in view after keyboard moves.
  useEffect(() => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-photo-id="${s.currentId}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [s.currentId]);

  // If filters hide the current photo, move to the first shown photo.
  useEffect(() => {
    if (ids.length && !ids.includes(s.currentId)) {
      const keep = s.selection.filter((id) => ids.includes(id));
      s.setSelection(keep.length ? keep : [ids[0]], keep[0] ?? ids[0]);
    }
  }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps

  const onTileClick = useCallback(
    (p: Photo, e: React.MouseEvent) => {
      const st = useWorkspaceStore.getState();
      if (e.shiftKey) st.select(p.id, 'range', ids);
      else if (e.metaKey || e.ctrlKey) st.select(p.id, 'toggle');
      else st.select(p.id, 'only');
    },
    [ids],
  );
  const onTileDouble = useCallback((p: Photo) => {
    if (Date.now() - mounted.current < 600) return;
    const st = useWorkspaceStore.getState();
    st.select(p.id);
    st.setView('loupe');
  }, []);
  const onTileMenu = useCallback((p: Photo, e: React.MouseEvent) => {
    e.preventDefault();
    const st = useWorkspaceStore.getState();
    let target = st.selection;
    if (!st.selection.includes(p.id)) {
      st.select(p.id);
      target = [p.id];
    }
    setMenu({ pos: { top: e.clientY, left: e.clientX }, ids: target });
  }, []);
  const onRate = useCallback((p: Photo, r: Rating) => useWorkspaceStore.getState().setRating([p.id], r), []);

  if (tethered) {
    return (
      <Box sx={{ flex: 1, position: 'relative', bgcolor: c('c-canvas-surface') }}>
        <EmptyState icon="camera" title="Waiting for your first shot" body="Press your camera shutter or click Capture" />
        <CaptureButton />
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex', flexDirection: 'column' }}>
    <Box ref={scroller} role="grid" aria-label="Photos" sx={{ flex: 1, minHeight: 0, overflowY: 'auto', bgcolor: c('c-canvas-surface') }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {tiles.map((p) => (
          <GridTile
            key={p.id}
            photo={p}
            selection={p.id === s.currentId ? 'current' : selected.has(p.id) ? 'selected' : 'none'}
            rating={ratingOf(p)}
            flagged={!!s.flagged[p.id]}
            highlighted={!!s.highlighted[p.id]}
            edits={s.edits[p.id]}
            showStack={s.tab === 'cull' && s.cull.status === 'complete' && (stacked || p.stackSize > 1)}
            showStatus={s.tab === 'edit'}
            before={s.before}
            onTileClick={onTileClick}
            onTileDouble={onTileDouble}
            onTileMenu={onTileMenu}
            onRate={onRate}
          />
        ))}
      </Box>
    </Box>
      {isTethered && <CaptureButton />}
      <PhotoContextMenu position={menu?.pos ?? null} photoIds={menu?.ids ?? []} surface="grid" onClose={() => setMenu(null)} />
    </Box>
  );
}

/** Round floating Capture button for tethered albums. */
export function CaptureButton() {
  const capture = useWorkspaceStore((s) => s.capture);
  return (
    <Tooltip title="Capture">
      <ButtonBase
        aria-label="Capture"
        onClick={capture}
        sx={{
          position: 'absolute', right: space(24), bottom: space(24), width: 56, height: 56, borderRadius: '50%',
          bgcolor: c('c-button-primary-surface'), color: c('c-button-primary-type'), boxShadow: '0 8px 24px rgba(0,0,0,.4)',
          '&:hover': { bgcolor: c('c-button-primary-surface-hover') },
        }}
      >
        <Icon name="camera" size="xl" filled />
      </ButtonBase>
    </Tooltip>
  );
}
