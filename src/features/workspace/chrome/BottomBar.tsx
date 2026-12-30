import { Box } from '@mui/material';
import { c, Icon, IconButton, Slider, space, stroke, t, textStyle } from '../../../design-system';
import { useVisiblePhotos } from '../../../app/store/selectors';
import { activeFilterCount } from '../../../app/store/filters';
import { useActiveFilters } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';

/** Grid bottom bar: counter · tile size · Before/After (Edit & Retouch). */
export function BottomBar() {
  const { ids, total } = useVisiblePhotos();
  const filters = useActiveFilters();
  const currentId = useWorkspaceStore((s) => s.currentId);
  const selection = useWorkspaceStore((s) => s.selection);
  const tileSize = useWorkspaceStore((s) => s.tileSize);
  const setTileSize = useWorkspaceStore((s) => s.setTileSize);
  const tab = useWorkspaceStore((s) => s.tab);
  const before = useWorkspaceStore((s) => s.before);
  const setBefore = useWorkspaceStore((s) => s.setBefore);
  const pos = ids.indexOf(currentId) + 1;
  const filtered = activeFilterCount(filters) > 0 && ids.length !== total;

  return (
    <Box
      sx={{
        height: 40, flexShrink: 0, display: 'flex', alignItems: 'center', gap: space(12), px: space(12),
        backgroundColor: c('c-appbar-surface'), borderTop: `${stroke(2)} solid ${c('c-divider')}`, minWidth: 0,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(6), minWidth: 0, flex: 1, color: t('ui-type-2'), ...textStyle('body-12r') }}>
        <Icon name="eye" size="m" />
        <Box component="span" sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          <Box component="span" sx={{ color: t('ui-type-1') }}>{pos || '–'} / {ids.length} Images</Box>
          {filtered && ` · ${total} in album`}
          {selection.length > 1 && ` · ${selection.length} selected`}
        </Box>
      </Box>
      <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: space(4) }}>
        <IconButton icon="minus" label="Smaller tiles" onClick={() => setTileSize(tileSize - 10)} />
        <Box sx={{ width: 88 }}>
          <Slider value={tileSize} onChange={setTileSize} aria-label="Tile size" />
        </Box>
        <IconButton icon="plus" label="Larger tiles" onClick={() => setTileSize(tileSize + 10)} />
      </Box>
      {tab === 'edit' && (
        <IconButton icon="square-split-horizontal" label={before ? 'After' : 'Before'} shortcut="\" selected={before} onClick={() => setBefore(!before)} />
      )}
    </Box>
  );
}
