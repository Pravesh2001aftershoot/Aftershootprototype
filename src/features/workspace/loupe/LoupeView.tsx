/**
 * Loupe (single-image view): canvas · duplicates strip · filmstrip · bottom bar.
 * Rendered by the workspace shell when view === 'loupe'. The side panel is LoupeSidePanel.
 */
import { Box, ButtonBase } from '@mui/material';
import { useEffect } from 'react';
import { Button, c, EmptyState, Icon, t } from '../../../design-system';
import { useStacked } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { DuplicatesStrip } from './DuplicatesStrip';
import { Filmstrip } from './Filmstrip';
import { LoupeBottomBar } from './LoupeBottomBar';
import { LoupeCanvas } from './LoupeCanvas';
import { keysBlocked, useLoupeUi } from './useLoupeUi';

export function LoupeView() {
  const tab = useWorkspaceStore((s) => s.tab);
  const tool = useWorkspaceStore((s) => s.loupeTool);
  const count = useWorkspaceStore((s) => s.photos.length);
  const cullDone = useWorkspaceStore((s) => s.cull.status === 'complete');
  const stacked = useStacked();
  const capture = useWorkspaceStore((s) => s.capture);

  // Esc → Grid (unless a tool owns Esc or the info card is open).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || keysBlocked(e)) return;
      const ui = useLoupeUi.getState();
      if (ui.infoOpen) {
        ui.setInfo(false);
      } else if (ui.scale !== null) {
        ui.setZoom(null);
      } else if (!['crop', 'masking', 'objectRemoval'].includes(useWorkspaceStore.getState().loupeTool) && useWorkspaceStore.getState().tab !== 'tether') {
        useWorkspaceStore.getState().setView('grid');
      } else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  if (tab === 'tether' && count === 0) {
    return (
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: c('c-canvas-surface') }}>
        <EmptyState
          icon="photo_camera"
          title="Waiting for your first shot"
          body="Press your camera shutter or click Capture"
          action={<Button variant="primary" size={32} startIcon="camera" onClick={capture}>Capture</Button>}
        />
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <LoupeCanvas />
      {tab === 'tether' && (
        <ButtonBase
          onClick={capture}
          aria-label="Capture"
          sx={{
            position: 'absolute', right: 20, bottom: 168, width: 56, height: 56, borderRadius: '50%', zIndex: 2,
            bgcolor: c('c-button-primary-surface'), color: t('ui-type-white'), boxShadow: '0 6px 20px rgba(0,0,0,.4)',
            '&:hover': { bgcolor: c('c-button-primary-surface-hover') },
          }}
        >
          <Icon name="camera" size="xl" filled />
        </ButtonBase>
      )}
      {tab === 'cull' && stacked && cullDone && tool === 'aiCulling' && <DuplicatesStrip />}
      <Filmstrip />
      <LoupeBottomBar />
    </Box>
  );
}
