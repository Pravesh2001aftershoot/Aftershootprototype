/** 64px strip of the current image's duplicate stack (Loupe, CULL, stacked, after a cull). */
import { Box, ButtonBase } from '@mui/material';
import { useMemo, useRef, useState } from 'react';
import { c, IconButton, Menu, MenuItem, ratingSurface, space, t, textStyle } from '../../../design-system';
import { useCurrentPhoto, useRatingOf, useStackOf } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { useLoupeUi } from './useLoupeUi';

export function DuplicatesStrip() {
  const photo = useCurrentPhoto();
  const stack = useStackOf(photo);
  const ratingOf = useRatingOf();
  const select = useWorkspaceStore((s) => s.select);
  const { dupPrefs, setDupPrefs } = useLoupeUi();
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const gear = useRef<HTMLButtonElement>(null);

  const ordered = useMemo(
    () => (dupPrefs.sortByImportance ? [...stack].sort((a, b) => ratingOf(b) - ratingOf(a) || a.dup - b.dup) : stack),
    [stack, dupPrefs.sortByImportance, ratingOf],
  );

  return (
    <Box sx={{ position: 'relative', flexShrink: 0, bgcolor: c('c-canvas-surface'), borderTop: `var(--ui-stroke-2) solid ${c('c-divider')}` }}>
      <ButtonBase
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? 'Show duplicates' : 'Hide duplicates'}
        sx={{ position: 'absolute', top: -14, left: '50%', ml: '-20px', width: 40, height: 14, borderRadius: '6px 6px 0 0', bgcolor: c('c-appbar-surface'), color: t('ui-type-2'), fontSize: 10, zIndex: 1 }}
      >
        {collapsed ? '▴' : '▾'}
      </ButtonBase>
      {!collapsed && (
        <Box sx={{ height: 64, display: 'flex', alignItems: 'center', gap: space(6), px: space(8) }}>
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: space(6), overflowX: 'auto', height: '100%', py: '6px' }}>
            {ordered.length <= 1 ? (
              <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3') }}>No Duplicates</Box>
            ) : (
              ordered.map((p) => {
                const r = ratingOf(p);
                const cur = p.id === photo?.id;
                return (
                  <ButtonBase
                    key={p.id}
                    onClick={() => select(p.id, 'only')}
                    aria-label={p.name}
                    sx={{ height: '100%', flexShrink: 0, flexDirection: 'column', gap: '3px', borderRadius: 'var(--ui-rounded-sm)' }}
                  >
                    <Box component="img" src={p.thumb} alt="" sx={{ height: 'calc(100% - 6px)', borderRadius: '2px', outline: cur ? `var(--ui-stroke-4) solid ${t('ui-edge-0')}` : 'none', outlineOffset: 1 }} />
                    <Box sx={{ width: 20, height: 3, borderRadius: 2, bgcolor: r ? ratingSurface(r) : c('c-rating-surface-0') }} />
                  </ButtonBase>
                );
              })
            )}
          </Box>
          <IconButton ref={gear} icon="settings" label="Duplicate options" onClick={() => setMenuOpen(true)} />
          <Menu open={menuOpen} anchorEl={gear.current} onClose={() => setMenuOpen(false)} width={220}>
            <MenuItem label="Sort by Importance" checkable checked={dupPrefs.sortByImportance} onClick={() => setDupPrefs({ sortByImportance: !dupPrefs.sortByImportance })} />
            <MenuItem label="Cycle through Duplicates" checkable checked={dupPrefs.cycle} onClick={() => setDupPrefs({ cycle: !dupPrefs.cycle })} />
            <MenuItem label="Show color border" checkable checked={dupPrefs.colorBorder} onClick={() => setDupPrefs({ colorBorder: !dupPrefs.colorBorder })} />
          </Menu>
        </Box>
      )}
    </Box>
  );
}
