import { Box } from '@mui/material';
import { useMemo, useState } from 'react';
import { Dialog, Kbd, space, stroke, t, Tag, TextField, textStyle } from '../../../design-system';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';

type Status = 'works' | 'toast' | 'soon';
type Row = [action: string, keys: string, status?: Status];

export const SHORTCUT_GROUPS: { id: string; title: string; rows: Row[] }[] = [
  {
    id: 'rate', title: 'General: Rate & Label', rows: [
      ['Assign 1 to 5 Stars', '1 – 5'], ['Clear star rating', '0'], ['Red, Yellow, Green, Blue, Purple label', '6 7 8 9 -', 'soon'],
      ['Clear color label', '=', 'soon'], ['Mark as Selected (Survey)', 'A'], ['Reject and remove all ratings (Survey)', 'X'], ['Flag the image', 'D'],
      ['Add to / remove from Highlights', 'Y'],
    ],
  },
  {
    id: 'navigate', title: 'General: Navigate & Select', rows: [
      ['Next / previous image', '→ ←'], ['Move up / down (Grid)', '↑ ↓'], ['Page up / down (Grid)', '⌥↑ ⌥↓', 'soon'], ['Grid view', 'G'], ['Loupe view', 'L'],
      ['Survey mode', 'N'], ['Show/Hide the right drawer', '/'], ['Go back to the previous screen', 'Esc'], ['Go to Crop / Masking', 'R / M'],
      ['Subject tab (Retouch)', '⇧F'], ['Background tab', '⇧B'], ['Patch tab', '⇧J'], ['Manual Editing panel', 'E'],
      ['Select next / previous image(s)', '⇧→ ⇧←'], ['Select none', '⌘D'], ['Select all', '⌘A'], ['Add or remove one / select a range', '⌘ Click / ⇧ Click'],
    ],
  },
  {
    id: 'canvas', title: 'General: Canvas and Others', rows: [
      ['Zoom In/Out', 'Space'], ['Fullscreen', 'F', 'toast'], ['Zoom with trackpad', 'Pinch'], ['Rotate left / right', '⌘[ ⌘]', 'toast'],
      ['Export', '⇧⌘E', 'soon'], ['Delete the current image', '⌫', 'toast'], ['Clone', "⌘'", 'toast'], ['Undo / Redo', '⌘Z / ⇧⌘Z'],
    ],
  },
  {
    id: 'duplicates', title: 'Culling: Duplicates & Faces', rows: [
      ['Next / previous in set', '. ,'], ['Swap the image (Survey)', 'S'], ['Reject all in a set', 'Z', 'soon'], ['Remove from view (Survey)', '⌘ Click'],
      ['Next / previous face', '⌥→ ⌥←'], ['Toggle Spray Can mode', '⌘K', 'soon'],
    ],
  },
  {
    id: 'edit', title: 'Editing: Edit & Retouch', rows: [
      ['Cycle through sliders', 'Tab ⇧Tab'], ['Slider up / down by 1 or 5', '↑ ↓ (⇧)'], ['Let go of the slider', 'Esc'], ['Before / After', '\\'],
      ['Copy / Paste edit settings', '⌘C ⌘V'], ['Show History', 'H', 'soon'], ['Reset all sliders', '⇧⌘R', 'soon'],
    ],
  },
  {
    id: 'crop', title: 'Editing: Crop & Masking', rows: [
      ['Reverse aspect ratio', 'X'], ['Apply crop', 'Enter'], ['Show/Hide Overlay', 'O'], ['Brush size', '[ ]'], ['Switch brush / eraser', 'hold ⌥'],
    ],
  },
];

/** Searchable, read-only list of keyboard shortcuts. */
export function ShortcutsModal() {
  const open = useWorkspaceStore((s) => s.modals.shortcuts);
  const close = useWorkspaceStore((s) => s.closeModal);
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return SHORTCUT_GROUPS;
    return SHORTCUT_GROUPS.map((g) => ({ ...g, rows: g.rows.filter((r) => r[0].toLowerCase().includes(term) || r[1].toLowerCase().includes(term)) })).filter((g) => g.rows.length);
  }, [q]);

  return (
    <Dialog open={open} onClose={() => close('shortcuts')} title="Keyboard Shortcuts" size="lg">
      <Box sx={{ position: 'sticky', top: 0, zIndex: 1, bgcolor: 'var(--c-dialog-surface)', pb: space(12) }}>
        <TextField fullWidth prefixIcon="magnifying-glass" placeholder="Search shortcuts" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      </Box>
      {groups.length === 0 && <Box sx={{ ...textStyle('13-r'), color: t('ui-type-3'), py: space(24), textAlign: 'center' }}>No shortcuts match “{q}”.</Box>}
      <Box sx={{ columns: { xs: 1, md: 2 }, columnGap: space(24) }}>
        {groups.map((g) => (
          <Box key={g.id} sx={{ breakInside: 'avoid', mb: space(16) }}>
            <Box sx={{ ...textStyle('11-sb', { uppercase: true }), color: t('ui-type-3'), mb: space(6) }}>{g.title}</Box>
            {g.rows.map(([action, keys, status]) => (
              <Box key={action} sx={{ display: 'flex', alignItems: 'center', gap: space(8), minHeight: 28, borderBottom: `${stroke(2)} solid ${t('ui-edge-6')}` }}>
                <Box sx={{ flex: 1, ...textStyle('12-r'), color: status === 'soon' ? t('ui-type-3') : t('ui-type-1') }}>{action}</Box>
                {status === 'soon' && <Tag backgroundStyle="color" size="xs">Not built</Tag>}
                {status === 'toast' && <Tag backgroundStyle="color" size="xs">Toast</Tag>}
                <Box sx={{ display: 'flex', gap: space(4) }}>
                  {keys.split(' ').filter((k) => k !== '/' || keys === '/').map((k, i) => (
                    <Kbd key={i}>{k}</Kbd>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Dialog>
  );
}
