import type { Tab } from '../../../app/store/useWorkspaceStore';
import type { RailItem } from '../contracts';

/** Loupe rail icons per tab. Keys equal LoupeTool values. */
export function loupeRailItems(tab: Tab): RailItem[] {
  if (tab === 'cull') return [{ key: 'aiCulling', icon: 'content_cut', label: 'AI Culling' }];
  if (tab === 'tether') return [{ key: 'tethering', icon: 'photo_camera', label: 'Tethering' }];
  return [
    { key: 'editing', icon: 'tune', label: 'Manual Editing', shortcut: 'E' },
    { key: 'crop', icon: 'crop_rotate', label: 'Crop & Rotate', shortcut: 'R' },
    { key: 'masking', icon: 'layers', label: 'Masking', shortcut: 'M' },
    { key: 'retouching', icon: 'face_retouching_natural', label: 'Retouching', shortcut: '⇧F', dividerBefore: true },
    { key: 'background', icon: 'wallpaper', label: 'Background Changer', shortcut: '⇧B' },
    { key: 'objectRemoval', icon: 'ink_eraser', label: 'Object Removal', shortcut: '⇧J' },
    { key: 'history', icon: 'history', label: 'History', dividerBefore: true },
  ];
}

/** Edit-key prefix that a tool's Reset clears. */
export const TOOL_PREFIX: Partial<Record<string, string>> = {
  editing: 'edit:',
  crop: 'crop:',
  masking: 'mask:',
  retouching: 'retouch:',
  background: 'bg:',
  objectRemoval: 'removal:',
};
