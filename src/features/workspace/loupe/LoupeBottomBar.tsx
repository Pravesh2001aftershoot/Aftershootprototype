/** 40px Loupe bottom bar: counter · name · info | rating + flag | zoom · Before/After. */
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { c, Icon, IconButton, RatingChip, space, t, textStyle } from '../../../design-system';
import { useCurrentPhoto, useRatingOf, useVisiblePhotos } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { useLoupeUi } from './useLoupeUi';
import { ZoomControl } from './ZoomControl';

export function LoupeBottomBar() {
  const theme = useTheme();
  const xs = useMediaQuery(theme.breakpoints.down('sm'));
  const photo = useCurrentPhoto();
  const { tiles, stacked } = useVisiblePhotos();
  const tab = useWorkspaceStore((s) => s.tab);
  const flagged = useWorkspaceStore((s) => (photo ? !!s.flagged[photo.id] : false));
  const before = useWorkspaceStore((s) => s.before);
  const { setRating, toggleFlag, setBefore } = useWorkspaceStore.getState();
  const ratingOf = useRatingOf();
  const { scale, fitScale, fillScale, setZoom, infoOpen, setInfo, persistZoom, setPersistZoom } = useLoupeUi();
  const mode = tab === 'cull' ? 'cull' : 'edit';

  const idx = photo ? tiles.findIndex((p) => (stacked ? p.image === photo.image : p.id === photo.id)) : -1;

  return (
    <Box
      sx={{
        height: 40, flexShrink: 0, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: space(8),
        px: space(12), bgcolor: c('c-appbar-surface'), borderTop: `var(--ui-stroke-2) solid ${c('c-divider')}`,
        ...textStyle('body-12r'), color: t('ui-type-2'),
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(6), minWidth: 0 }}>
        <Icon name="eye" size="m" />
        <Box component="span" sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          {idx + 1} / {tiles.length}
        </Box>
        {!xs && photo && (
          <Box component="span" sx={{ color: t('ui-type-1'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
            {photo.name}
          </Box>
        )}
        {photo && <IconButton icon="info" label="Image info" selected={infoOpen} onClick={() => setInfo(!infoOpen)} />}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8) }}>
        {photo && <RatingChip value={ratingOf(photo)} onChange={(r) => setRating([photo.id], r)} size={xs ? 'sm' : 'md'} />}
        {photo && <IconButton icon="flag" label={flagged ? 'Unflag' : 'Flag'} shortcut="D" selected={flagged} onClick={() => toggleFlag([photo.id])} />}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: space(4) }}>
        <ZoomControl
          compact={xs}
          percent={scale === null ? null : scale * 100}
          fitPercent={fitScale * 100}
          onFit={() => setZoom(null)}
          onFill={() => setZoom(fillScale)}
          onPreset={(z) => setZoom(z / 100)}
          persist={persistZoom[mode]}
          onPersist={(v) => setPersistZoom(mode, v)}
        />
        {tab !== 'cull' && (
          <IconButton icon="square-split-horizontal" label={before ? 'After' : 'Before'} shortcut="\" selected={before} onClick={() => setBefore(!before)} />
        )}
      </Box>
    </Box>
  );
}
