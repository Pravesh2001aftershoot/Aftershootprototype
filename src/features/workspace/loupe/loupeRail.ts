import type { Tab } from '../../../app/store/useWorkspaceStore';
import type { RailItem } from '../contracts';

/** Loupe rail icons per tab. Keys equal LoupeTool values. */
export function loupeRailItems(tab: Tab): RailItem[] {
  if (tab === 'cull') return [{ key: 'aiCulling', icon: 'scissors', label: 'AI Culling' }];
  if (tab === 'tether') return [{ key: 'tethering', icon: 'camera', label: 'Tethering' }];
  return [
    { key: 'editing', icon: 'sliders-horizontal', label: 'Manual Editing', shortcut: 'E' },
    { key: 'crop', icon: 'crop', label: 'Crop & Rotate', shortcut: 'R' },
    { key: 'masking', icon: 'stack-simple', label: 'Masking', shortcut: 'M' },
    { key: 'retouching', icon: 'user-focus', label: 'Retouching', shortcut: '⇧F', dividerBefore: true },
    { key: 'background', icon: 'mountains', label: 'Background Changer', shortcut: '⇧B' },
    { key: 'objectRemoval', icon: 'eraser', label: 'Object Removal', shortcut: '⇧J' },
    { key: 'history', icon: 'clock-counter-clockwise', label: 'History', dividerBefore: true },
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
