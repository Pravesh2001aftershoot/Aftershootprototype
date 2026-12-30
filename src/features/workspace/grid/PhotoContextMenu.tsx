import { Box } from '@mui/material';
import type { PopoverPosition } from '@mui/material';
import {
  Menu, MenuDivider, MenuItem, RATING_COLOR_NAME, ratingSurface, type Rating,
} from '../../../design-system';
import { plural } from '../../../app/lib/hash';
import { useAppStore } from '../../../app/store/useAppStore';
import { useRatingOf } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { exportToast, openExportFolder } from '../chrome/ExportMenu';
import { TAG_ORDER } from '../panels/cullLabels';

export interface PhotoContextMenuProps {
  /** Pointer position; null = closed. */
  position: PopoverPosition | null;
  photoIds: number[];
  /** Where it was opened: changes which items show. */
  surface: 'grid' | 'loupe' | 'survey' | 'filmstrip';
  onClose: () => void;
}

/** Right-click photo menu, shared by grid tiles, filmstrip, Loupe and Survey. */
export function PhotoContextMenu({ position, photoIds, surface, onClose }: PhotoContextMenuProps) {
  const s = useWorkspaceStore();
  const ratingOf = useRatingOf();
  const toast = useAppStore((x) => x.showToast);
  const n = photoIds.length;
  const photos = photoIds.map((id) => s.byId.get(id)).filter(Boolean) as NonNullable<ReturnType<typeof s.byId.get>>[];
  const shared = photos.length && photos.every((p) => ratingOf(p) === ratingOf(photos[0])) ? ratingOf(photos[0]) : null;
  const allFlagged = photoIds.every((id) => s.flagged[id]);
  const allHi = photoIds.every((id) => s.highlighted[id]);
  const running = s.cull.status === 'running' || s.aiEdit.status === 'running';
  const run = (fn: () => void) => () => {
    fn();
    onClose();
  };
  const word = plural(n, 'photo');
  const exportTargets = (
    <>
      <MenuItem label="Export to Folder…" icon="folder_open" onClick={run(() => openExportFolder(n))} />
      <MenuItem label="Lightroom Classic" onClick={run(() => exportToast(n, 'Lightroom Classic'))} />
      <MenuItem label="Photoshop" onClick={run(() => exportToast(n, 'Photoshop'))} />
      <MenuItem
        label="Other Apps"
        submenu={['Lightroom', 'Capture One', 'Adobe Bridge'].map((a) => (
          <MenuItem key={a} label={a} onClick={run(() => exportToast(n, a))} />
        ))}
      />
    </>
  );

  return (
    <Menu open={!!position} position={position} onClose={onClose} width={240} align="left">
      <MenuItem label={n > 1 ? `Export ${n} photos` : 'Export Image'} icon="ios_share" submenu={exportTargets} />
      <MenuItem
        label="Change Stars"
        icon="star"
        submenu={([0, 1, 2, 3, 4, 5] as Rating[]).map((r) => (
          <MenuItem key={r} label={r === 0 ? 'No stars' : '★'.repeat(r)} checkable checked={shared === r} shortcut={String(r)} onClick={run(() => s.setRating(photoIds, r))} />
        ))}
      />
      <MenuItem
        label="Change Colors"
        icon="palette"
        submenu={TAG_ORDER.map((r) => (
          <MenuItem
            key={r}
            label={RATING_COLOR_NAME[r]}
            leading={<Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: r ? ratingSurface(r) : 'transparent', border: r ? 'none' : '1px solid var(--ui-edge-4)' }} />}
            checkable
            checked={shared === r}
            onClick={run(() => s.setRating(photoIds, r))}
          />
        ))}
      />
      <MenuItem label={allFlagged ? 'Unflag Image' : 'Flag Image'} icon="flag" shortcut="D" onClick={run(() => s.toggleFlag(photoIds))} />
      <MenuItem label={allHi ? 'Remove from Highlights' : 'Add to Highlights'} icon="kid_star" shortcut="Y" onClick={run(() => s.toggleHighlight(photoIds))} />
      <MenuDivider />
      {surface !== 'loupe' && (
        <MenuItem label="Open in Loupe View" icon="crop_square" shortcut="L" onClick={run(() => { s.select(photoIds[0]); s.setView('loupe'); })} />
      )}
      {s.tab === 'cull' && surface !== 'survey' && (
        <MenuItem label="Open in Survey Mode" icon="view_column_2" shortcut="N" disabled={s.cull.status !== 'complete'} onClick={run(() => { s.select(photoIds[0]); s.setView('survey'); })} />
      )}
      <MenuItem label="Open in Fullscreen" icon="fullscreen" shortcut="F" onClick={run(() => toast('Open in Fullscreen'))} />
      <MenuItem label="Rotate Image Left" icon="rotate_left" shortcut="⌘[" onClick={run(() => toast(`Rotated ${word} left`))} />
      <MenuItem label="Rotate Image Right" icon="rotate_right" shortcut="⌘]" onClick={run(() => toast(`Rotated ${word} right`))} />
      <MenuDivider />
      <MenuItem label="Reveal in Finder" icon="folder" onClick={run(() => toast('Revealed in Finder'))} />
      <MenuItem
        label="Set as Album Cover"
        icon="image"
        disabled={n > 1}
        onClick={run(() => {
          useAppStore.getState().updateAlbum(s.albumName, { cover: photos[0]?.thumb });
          toast('Album cover updated');
        })}
      />
      <MenuItem label="Edit Capture Time" icon="schedule" onClick={run(() => toast('Edit Capture Time'))} />
      <MenuItem label="Report AI Issues" icon="flag_circle" onClick={run(() => toast(`Report AI issues · ${s.tab === 'cull' ? 'Culling' : 'Editing'}`))} />
      {s.tab === 'edit' && <MenuItem label={n > 1 ? `Clone ${n} photos` : 'Clone Image'} icon="content_copy" shortcut="⌘'" onClick={run(() => toast(`Cloned ${word}`))} />}
      <MenuDivider />
      <MenuItem label={n > 1 ? `Delete ${n} photos` : 'Delete Image'} icon="delete" negative shortcut="⌫" disabled={running} onClick={run(() => toast(`Delete ${word}`))} />
    </Menu>
  );
}
