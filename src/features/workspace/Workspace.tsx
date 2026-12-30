import { Box, Drawer, useMediaQuery, useTheme } from '@mui/material';
import { useLayoutEffect, useState } from 'react';
import { c, IconButton, space, stroke, t, textStyle } from '../../design-system';
import { useAppStore } from '../../app/store/useAppStore';
import { useVisiblePhotos } from '../../app/store/selectors';
import { useWorkspaceStore, type GridRail, type LoupeTool } from '../../app/store/useWorkspaceStore';
import { AppBar } from './chrome/AppBar';
import { BottomBar } from './chrome/BottomBar';
import { Rail } from './chrome/Rail';
import { ViewBar } from './chrome/ViewBar';
import type { RailItem } from './contracts';
import { GridView } from './grid/GridView';
import { gridColumns, useWorkspaceKeys } from './hooks/useWorkspaceKeys';
import { LoupeSidePanel } from './loupe/LoupeSidePanel';
import { LoupeView } from './loupe/LoupeView';
import { loupeRailItems } from './loupe/loupeRail';
import { CullSettingsModal } from './modals/CullSettingsModal';
import { EditSettingsModal } from './modals/EditSettingsModal';
import { ExportFolderModal } from './modals/ExportFolderModal';
import { ShortcutsModal } from './modals/ShortcutsModal';
import { SyncSettingsModal } from './modals/SyncSettingsModal';
import { TetherSetupModal } from './modals/TetherSetupModal';
import { RailPanel } from './panels/RailPanel';
import { SurveySidePanel } from './survey/SurveySidePanel';
import { SurveyView } from './survey/SurveyView';

const PANEL_WIDTH = 344;

/**
 * Album workspace shell: AppBar · [ViewBar + view] · side panel · rail.
 * Keyed on albumSession by App, so every open starts fresh.
 */
export function Workspace() {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const [ready, setReady] = useState(false);
  const [spray, setSpray] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Init the album before first paint.
  useLayoutEffect(() => {
    const app = useAppStore.getState();
    const album = app.albums.find((a) => a.name === app.albumName);
    useWorkspaceStore.getState().initAlbum({
      name: app.albumName ?? 'Album',
      set: album?.set ?? 'sample',
      count: album?.photoCount ?? 60,
      isNew: app.isAlbumNew,
      tethered: app.isAlbumTethered,
      section: app.activeSection,
    });
    setReady(true);
  }, []);

  const view = useWorkspaceStore((s) => s.view);
  const tab = useWorkspaceStore((s) => s.tab);
  const panelOpen = useWorkspaceStore((s) => s.panelOpen);
  const gridRail = useWorkspaceStore((s) => s.gridRail);
  const loupeTool = useWorkspaceStore((s) => s.loupeTool);
  const tileSize = useWorkspaceStore((s) => s.tileSize);
  const { ids } = useVisiblePhotos();
  useWorkspaceKeys(ids, { columns: gridColumns(tileSize, typeof window !== 'undefined' ? window.innerWidth : 1200) });

  const shared: RailItem[] = [
    { key: 'spray', icon: 'paint-roller', label: 'Spray Can', position: 'bottom', active: spray, action: () => setSpray((v) => !v) },
    {
      key: 'shortcuts', icon: 'keyboard', label: 'Keyboard shortcuts', position: 'bottom',
      action: () => useWorkspaceStore.getState().openModal('shortcuts'),
    },
  ];
  const oneClick: RailItem = {
    key: 'oneClick', icon: 'lightning', label: 'One Click', tone: 'brand', action: () => useAppStore.getState().openOneClick(),
  };

  let railItems: RailItem[];
  let selectedKey: string;
  if (view === 'grid') {
    railItems = [
      oneClick,
      ...(tab === 'cull'
        ? [{ key: 'aiCulling', icon: 'scissors', label: 'AI Culling' } satisfies RailItem]
        : [
            { key: 'aiEditing', icon: 'magic-wand', label: 'AI Editing' } satisfies RailItem,
            { key: 'aiRetouching', icon: 'user-focus', label: 'AI Retouching' } satisfies RailItem,
          ]),
      ...shared,
    ];
    selectedKey = gridRail;
  } else {
    const fromLoupe = loupeRailItems(tab).filter((i) => i.key !== 'spray' && i.key !== 'shortcuts');
    railItems = [...fromLoupe, ...shared];
    selectedKey = view === 'survey' ? 'aiCulling' : loupeTool;
  }

  const onRailSelect = (key: string) => {
    const s = useWorkspaceStore.getState();
    if (!desktop) {
      // Mobile: rail opens a bottom sheet; tapping the open item closes it.
      const current = view === 'grid' ? s.gridRail : s.loupeTool;
      if (key === current && sheetOpen) return setSheetOpen(false);
      if (view === 'grid') useWorkspaceStore.setState({ gridRail: key as GridRail, panelOpen: true });
      else useWorkspaceStore.setState({ loupeTool: key as LoupeTool, panelOpen: true });
      return setSheetOpen(true);
    }
    if (view === 'grid') s.setGridRail(key as GridRail);
    else s.setLoupeTool(key as LoupeTool);
  };

  if (!ready) return <Box sx={{ height: '100dvh', bgcolor: c('c-canvas-surface') }} />;

  const main =
    view === 'grid' ? (
      <>
        <GridView />
        <BottomBar />
      </>
    ) : view === 'loupe' ? (
      <LoupeView />
    ) : (
      <SurveyView />
    );
  const panel = view === 'grid' ? <RailPanel /> : view === 'loupe' ? <LoupeSidePanel /> : <SurveySidePanel />;
  const panelTitle = railItems.find((i) => i.key === selectedKey)?.label ?? '';

  return (
    <Box sx={{ height: '100dvh', display: 'flex', flexDirection: 'column', bgcolor: t('ui-surface-0'), overflow: 'hidden', color: t('ui-type-1') }}>
      <AppBar />
      <Box sx={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <Box component="main" sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <ViewBar />
          <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', position: 'relative' }}>{main}</Box>
        </Box>
        {desktop && panelOpen && (
          <Box
            component="aside"
            aria-label="Side panel"
            sx={{ width: PANEL_WIDTH, flexShrink: 0, minHeight: 0, display: 'flex', flexDirection: 'column', bgcolor: c('c-panel-surface'), borderLeft: `${stroke(2)} solid ${c('c-divider')}` }}
          >
            {panel}
          </Box>
        )}
        {desktop && <Rail items={railItems} selectedKey={selectedKey} onSelect={onRailSelect} />}
      </Box>
      {!desktop && <Rail items={railItems} selectedKey={sheetOpen ? selectedKey : null} onSelect={onRailSelect} orientation="horizontal" />}
      {!desktop && (
        <Drawer
          anchor="bottom"
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          slotProps={{ paper: { sx: { maxHeight: '70vh', height: '70vh', borderTopLeftRadius: 'var(--ui-rounded-2xl)', borderTopRightRadius: 'var(--ui-rounded-2xl)', display: 'flex', flexDirection: 'column' } } }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: space(12), py: space(8), borderBottom: `${stroke(2)} solid ${c('c-divider')}` }}>
            <Box sx={{ width: 32, height: 4, borderRadius: 'var(--ui-rounded-full)', bgcolor: t('ui-edge-5'), position: 'absolute', top: 6, left: '50%', transform: 'translateX(-50%)' }} />
            <Box sx={{ ...textStyle('12-sb', { uppercase: true }), color: t('ui-type-1'), pt: space(4) }}>{panelTitle}</Box>
            <IconButton icon="x" label="Close panel" onClick={() => setSheetOpen(false)} />
          </Box>
          <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{panel}</Box>
        </Drawer>
      )}
      <CullSettingsModal />
      <EditSettingsModal />
      <ExportFolderModal />
      <ShortcutsModal />
      <SyncSettingsModal />
      <TetherSetupModal />
    </Box>
  );
}
