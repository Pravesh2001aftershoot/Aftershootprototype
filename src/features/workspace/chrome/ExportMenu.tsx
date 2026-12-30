import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { Banner, Button, IconButton, Menu, MenuDivider, MenuHeading, MenuItem, space } from '../../../design-system';
import { useAppStore } from '../../../app/store/useAppStore';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { plural } from '../../../app/lib/hash';

/** Fire from anywhere (e.g. a context menu) to open the Export to Folder modal. */
export const openExportFolder = (count: number) => window.dispatchEvent(new CustomEvent('aftershoot:export-folder', { detail: count }));

export const exportToast = (count: number, target: string) =>
  useAppStore.getState().showToast(`Exporting ${plural(count, 'photo')} to ${target}`);

/** Export button + menu in the app bar. Nothing is ever really exported. */
export function ExportMenu() {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [nudgeHidden, setNudgeHidden] = useState(false);
  const count = useWorkspaceStore((s) => Math.max(1, s.selection.length));
  const tab = useWorkspaceStore((s) => s.tab);
  const aiEditDone = useWorkspaceStore((s) => s.aiEdit.status === 'complete');
  const openModal = useWorkspaceStore((s) => s.openModal);

  useEffect(() => {
    const h = (e: Event) => openModal('exportFolder', (e as CustomEvent<number>).detail ?? 1);
    window.addEventListener('aftershoot:export-folder', h);
    return () => window.removeEventListener('aftershoot:export-folder', h);
  }, [openModal]);

  const go = (target: string) => {
    setOpen(false);
    exportToast(count, target);
  };
  const showNudge = tab === 'cull' && !aiEditDone && !nudgeHidden;

  return (
    <>
      {compact ? (
        <IconButton ref={ref} icon="ios_share" label="Export" size={28} onClick={() => setOpen(true)} selected={open} />
      ) : (
        <Button ref={ref} startIcon="ios_share" onClick={() => setOpen(true)} sx={open ? { bgcolor: 'var(--c-button-secondary-surface-hover)' } : undefined}>
          Export
        </Button>
      )}
      <Menu open={open} anchorEl={ref.current} onClose={() => setOpen(false)} width={248}>
        {showNudge && (
          <Box sx={{ p: space(4), pb: space(8) }}>
            <Banner
              icon="auto_awesome"
              title="You haven't edited these photos yet"
              body="Try AI Editing to bring out the best before exporting."
              actionLabel="Try Editing"
              onAction={() => {
                setOpen(false);
                const s = useWorkspaceStore.getState();
                s.setTab('edit');
                s.setGridRail('aiEditing');
                useWorkspaceStore.setState({ panelOpen: true });
              }}
              onDismiss={() => setNudgeHidden(true)}
            />
          </Box>
        )}
        <MenuHeading>{plural(count, 'Photo')} Selected</MenuHeading>
        <MenuItem
          icon="folder_open"
          label="Export to Folder…"
          onClick={() => {
            setOpen(false);
            openModal('exportFolder', count);
          }}
        />
        <MenuItem icon="history" label="Previous Settings" onClick={() => go('Previous Settings')} />
        <MenuItem icon="verified" label="Final" onClick={() => go('Final JPEG')} />
        <MenuDivider />
        <MenuHeading>Open in</MenuHeading>
        <MenuItem label="Lightroom Classic" icon="open_in_new" onClick={() => go('Lightroom Classic')} />
        <MenuItem label="Photoshop" icon="open_in_new" onClick={() => go('Photoshop')} />
        <MenuItem
          label="Other Apps"
          icon="apps"
          submenu={
            <>
              {['Lightroom', 'Capture One', 'Adobe Bridge'].map((a) => (
                <MenuItem key={a} label={a} onClick={() => go(a)} />
              ))}
            </>
          }
        />
      </Menu>
    </>
  );
}
