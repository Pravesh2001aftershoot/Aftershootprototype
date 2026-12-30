import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Banner, Button, GalleryCard, IconButton, Menu, MenuDivider, MenuHeading, MenuItem, space } from '../../../design-system';
import { useAppStore } from '../../../app/store/useAppStore';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { useRatingOf } from '../../../app/store/selectors';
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
  const cullDone = useWorkspaceStore((s) => s.cull.status === 'complete');
  const openModal = useWorkspaceStore((s) => s.openModal);
  const albumName = useWorkspaceStore((s) => s.albumName);
  const photos = useWorkspaceStore((s) => s.photos);
  const selection = useWorkspaceStore((s) => s.selection);
  const ratingOf = useRatingOf();
  // The Gallery holds the selection when several photos are selected, otherwise the 3★+ picks.
  const galleryPhotos = useMemo(() => {
    if (selection.length > 1) {
      const ids = new Set(selection);
      return photos.filter((p) => ids.has(p.id));
    }
    return photos.filter((p) => ratingOf(p) >= 3);
  }, [photos, selection, ratingOf]);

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
  // After AI Culling or AI Editing has run, tell the user a Gallery was made from their selection.
  // The "not edited yet" nudge wins: the two never show together.
  const showGallery = (cullDone || aiEditDone) && !showNudge && galleryPhotos.length > 0;

  return (
    <>
      {compact ? (
        <IconButton ref={ref} icon="export" label="Export" size="sm" onClick={() => setOpen(true)} isActive={open} />
      ) : (
        <Button ref={ref} prefixIcon="export" onClick={() => setOpen(true)} sx={open ? { bgcolor: 'var(--c-button-secondary-surface-hover)' } : undefined}>
          Export
        </Button>
      )}
      <Menu open={open} anchorEl={ref.current} onClose={() => setOpen(false)} width={248}>
        {showGallery && (
          <Box sx={{ p: space(4), pb: space(8) }}>
            <GalleryCard
              header="We've created a Gallery for you"
              message={`${plural(galleryPhotos.length, 'photo')} ready to share.`}
              name={albumName || undefined}
              photos={galleryPhotos.slice(0, 3).map((p) => p.thumb)}
              count={galleryPhotos.length}
              // Static CTA for now: will redirect to the Gallery once Galleries exist in the prototype.
              onAction={() => {
                setOpen(false);
                useAppStore.getState().showToast('Galleries are coming soon');
              }}
            />
          </Box>
        )}
        {showNudge && (
          <Box sx={{ p: space(4), pb: space(8) }}>
            <Banner
              variant="info"
              alignment="vertical"
              icon="sparkle"
              header="You haven't edited these photos yet"
              message="Try AI Editing to bring out the best before exporting."
              actions={[{
                label: 'Try Editing',
                onClick: () => {
                  setOpen(false);
                  const s = useWorkspaceStore.getState();
                  s.setTab('edit');
                  s.setGridRail('aiEditing');
                  useWorkspaceStore.setState({ panelOpen: true });
                },
              }]}
              onClose={() => setNudgeHidden(true)}
            />
          </Box>
        )}
        <MenuHeading>{plural(count, 'Photo')} Selected</MenuHeading>
        <MenuItem
          icon="folder-open"
          label="Export to Folder…"
          onClick={() => {
            setOpen(false);
            openModal('exportFolder', count);
          }}
        />
        <MenuItem icon="clock-counter-clockwise" label="Previous Settings" onClick={() => go('Previous Settings')} />
        <MenuItem icon="seal-check" label="Final" onClick={() => go('Final JPEG')} />
        <MenuItem icon="images" label="Galleries" onClick={() => go('Galleries')} />
        <MenuDivider />
        <MenuHeading>Open in</MenuHeading>
        <MenuItem label="Lightroom Classic" icon="arrow-square-out" onClick={() => go('Lightroom Classic')} />
        <MenuItem label="Photoshop" icon="arrow-square-out" onClick={() => go('Photoshop')} />
        <MenuItem
          label="Other Apps"
          icon="dots-nine"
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
