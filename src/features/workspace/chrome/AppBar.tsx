import { Box, ButtonBase, useMediaQuery, useTheme } from '@mui/material';
import { useRef, useState } from 'react';
import {
  Button, c, Icon, IconButton, Menu, MenuHeading, p, SegmentedTabs, space, stroke, Switch, t, textStyle,
} from '../../../design-system';
import { useAppStore } from '../../../app/store/useAppStore';
import { useWorkspaceStore, type Tab } from '../../../app/store/useWorkspaceStore';
import { useFeatureFlags } from '../hooks/useFeatureFlags';
import { ExportMenu } from './ExportMenu';
import { ThemeToggle } from '../../../app/ThemeToggle';

/** 40px app bar: Home · album name · Add | CULL / EDIT & RETOUCH | Export · chat · ⋮ */
export function AppBar() {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const albumName = useAppStore((s) => s.albumName) ?? '';
  const tethered = useAppStore((s) => s.isAlbumTethered);
  const goHome = useAppStore((s) => s.goHome);
  const openNewAlbum = useAppStore((s) => s.openNewAlbum);
  const tab = useWorkspaceStore((s) => s.tab);
  const setTab = useWorkspaceStore((s) => s.setTab);
  const flagsRef = useRef<HTMLButtonElement>(null);
  const [flagsOpen, setFlagsOpen] = useState(false);
  const browsePanels = useFeatureFlags((s) => s.browsePanels);
  const setFlag = useFeatureFlags((s) => s.setFlag);

  const tabs: { value: Tab; label: string }[] = tethered
    ? [{ value: 'tether', label: 'Tether' }, { value: 'edit', label: compact ? 'Edit' : 'Edit & Retouch' }]
    : [{ value: 'cull', label: 'Cull' }, { value: 'edit', label: compact ? 'Edit' : 'Edit & Retouch' }];

  const onTab = (v: Tab) => {
    setTab(v);
    if (tethered && v === 'edit') useWorkspaceStore.getState().setView('grid');
    if (tethered && v === 'tether') useWorkspaceStore.setState({ view: 'loupe', loupeTool: 'tethering' });
  };

  const side = { flex: { xs: '1 1 0', md: '0 0 400px' }, minWidth: 0, display: 'flex', alignItems: 'center', gap: space(4) };

  return (
    <Box
      component="header"
      sx={{
        height: 40, flexShrink: 0, display: 'flex', alignItems: 'center', px: space(8), gap: space(8),
        backgroundColor: c('c-appbar-surface'), borderBottom: `${stroke(2)} solid ${c('c-divider')}`,
      }}
    >
      <Box sx={side}>
        <IconButton icon="house" label="Home" size="sm" onClick={goHome} />
        <ButtonBase
          aria-label="Album name"
          sx={{
            gap: space(4), minWidth: 0, maxWidth: { xs: 120, sm: 220 }, px: space(4), borderRadius: 'var(--ui-rounded-md)', color: t('ui-type-1'),
            ...textStyle('13-m'), '&:hover .pencil': { color: t('ui-type-0') },
          }}
        >
          <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{albumName}</Box>
          {!compact && (
            <Box component="span" className="pencil" sx={{ display: 'inline-flex', color: t('ui-type-3') }}>
              <Icon name="pencil-simple" size="s" />
            </Box>
          )}
        </ButtonBase>
        {compact ? (
          <IconButton icon="image-square" label="Add photos" size="sm" onClick={() => openNewAlbum(albumName)} />
        ) : (
          <Button variant="text" prefixIcon="plus" size="sm" onClick={() => openNewAlbum(albumName)}>Add</Button>
        )}
      </Box>

      <Box sx={{ flex: { xs: '0 0 auto', md: '1 1 auto' }, display: 'flex', justifyContent: 'center', minWidth: 0 }}>
        <SegmentedTabs uppercase ariaLabel="Workspace" value={tab} onChange={onTab} options={tabs} />
      </Box>

      <Box sx={{ ...side, flex: { xs: '0 0 auto', md: '0 0 400px' }, justifyContent: 'flex-end' }}>
        <ExportMenu />
        {!compact && (
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <IconButton icon="chat-circle" label="Chat" size="sm" tooltip={false} />
            <Box sx={{ position: 'absolute', top: 5, right: 5, width: 6, height: 6, borderRadius: '50%', bgcolor: p('ui-color-green-500'), pointerEvents: 'none' }} />
          </Box>
        )}
        <ThemeToggle />
        <IconButton ref={flagsRef} icon="dots-three-vertical" label="Prototype flags" size="sm" onClick={() => setFlagsOpen(true)} isActive={flagsOpen} />
        <Menu open={flagsOpen} anchorEl={flagsRef.current} onClose={() => setFlagsOpen(false)} width={300}>
          <MenuHeading>Prototype flags</MenuHeading>
          <Box sx={{ px: space(8), py: space(8), display: 'flex', flexDirection: 'column', gap: space(6) }}>
            <Switch checked={browsePanels} onChange={(v) => setFlag('browsePanels', v)} label="Browse panels for AI Profiles & Presets" labelPlacement="start" />
            <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>
              Clicking the underlined AI Profile / Preset / Retouch Preset value opens a browse panel beside the side panel. Off: clicking it does nothing.
            </Box>
          </Box>
        </Menu>
      </Box>
    </Box>
  );
}
