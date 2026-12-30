import { Box, ButtonBase, Collapse } from '@mui/material';
import { useState } from 'react';
import { Button, Checkbox, Dialog, Icon, radius, space, stroke, t, textStyle } from '../../../design-system';
import { plural } from '../../../app/lib/hash';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';

const GROUPS: { id: string; title: string; items: string[] }[] = [
  { id: 'edits', title: 'Edits', items: ['Color Profile', 'White Balance', 'Light', 'Presence', 'Point Curve', 'HSL Hue', 'HSL Saturation', 'HSL Luminance', 'Color Grading', 'Sharpening', 'Noise Reduction', 'Calibration'] },
  { id: 'masks', title: 'Masks', items: ['Masking'] },
  { id: 'crop', title: 'Crop & Straighten', items: ['Crop & Straighten Angle'] },
  { id: 'retouch', title: 'Retouching', items: ['Acne', 'Blemish', 'Face Wrinkles', 'Dodge & Burn', 'Face Enhance', 'Eye Cleanup'] },
  { id: 'bg', title: 'Background', items: ['Backdrop', 'Fill & Position', 'Flip & Rotate', 'AI Shadows'] },
  { id: 'removal', title: 'Object Removal', items: ['Smart Object', 'Manual Patch'] },
];
const ALL = GROUPS.flatMap((g) => g.items);

/** Remembered across opens within a page load. */
let saved = new Set(ALL);
let askOnCopy = true;
export const shouldAskOnCopy = () => askOnCopy;

/**
 * Chooses which settings Copy (⌘C) and Sync carry. Simplified "By tool" layout.
 * Only edit/crop values are really copied by the store's paste.
 */
export function SyncSettingsModal() {
  const mode = useWorkspaceStore((s) => s.modals.sync);
  const close = useWorkspaceStore((s) => s.closeModal);
  const copyEdits = useWorkspaceStore((s) => s.copyEdits);
  const pasteEdits = useWorkspaceStore((s) => s.pasteEdits);
  const selection = useWorkspaceStore((s) => s.selection);
  const currentId = useWorkspaceStore((s) => s.currentId);
  const name = useWorkspaceStore((s) => s.byId.get(s.currentId)?.name ?? '');
  const [ticks, setTicks] = useState<Set<string>>(() => new Set(saved));
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [ask, setAsk] = useState(askOnCopy);
  const targets = selection.filter((id) => id !== currentId);

  const onClose = () => close('sync');
  const groupState = (items: string[]) => {
    const on = items.filter((i) => ticks.has(i)).length;
    return { all: on === items.length, some: on > 0 && on < items.length, on };
  };
  const toggleGroup = (items: string[]) =>
    setTicks((s) => {
      const n = new Set(s);
      const all = items.every((i) => n.has(i));
      items.forEach((i) => (all ? n.delete(i) : n.add(i)));
      return n;
    });
  const toggleOne = (i: string) =>
    setTicks((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  const commit = () => {
    saved = new Set(ticks);
    askOnCopy = ask;
  };

  const subtitle = mode === 'copy' ? `Select the settings to copy from ${name}.` : `Select the settings to sync from ${name} to ${plural(targets.length, 'photo')}.`;
  const label = mode === 'copy' ? 'Copy' : 'Sync';

  return (
    <Dialog
      open={!!mode}
      onClose={onClose}
      title={mode === 'copy' ? 'Copy Settings' : 'Sync Settings'}
      subtitle={subtitle}
      width={600}
      footer={
        <>
          <Box sx={{ flex: 1 }}>
            <Checkbox checked={ask} onChange={setAsk} label={`Show every time when ${mode === 'copy' ? 'copying' : 'syncing'}`} />
          </Box>
          <Button variant="ghost" onClick={() => setTicks(ticks.size === ALL.length ? new Set() : new Set(ALL))}>
            {ticks.size === ALL.length ? 'Select None' : 'Select All'}
          </Button>
          <Button
            variant="primary"
            disabled={ticks.size === 0}
            onClick={() => {
              commit();
              onClose();
              if (mode === 'copy') copyEdits();
              else pasteEdits(targets);
            }}
          >
            {label}
          </Button>
        </>
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(4) }}>
        {GROUPS.map((g) => {
          const st = groupState(g.items);
          return (
            <Box key={g.id} sx={{ borderRadius: radius('lg'), border: `${stroke(2)} solid ${t('ui-edge-6')}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), px: space(8), minHeight: 36 }}>
                <ButtonBase aria-label={open[g.id] ? 'Collapse' : 'Expand'} onClick={() => setOpen((o) => ({ ...o, [g.id]: !o[g.id] }))} sx={{ color: t('ui-type-2') }}>
                  <Icon name="keyboard_arrow_down" size="md" style={{ transform: open[g.id] ? 'none' : 'rotate(-90deg)', transition: 'transform .2s' }} />
                </ButtonBase>
                <Checkbox checked={st.all} indeterminate={st.some} onChange={() => toggleGroup(g.items)} label={g.title.toUpperCase()} />
                <Box sx={{ flex: 1 }} />
                <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3') }}>{st.on} of {g.items.length}</Box>
              </Box>
              <Collapse in={!!open[g.id]}>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: space(6), px: space(36), pb: space(12) }}>
                  {g.items.map((i) => (
                    <Checkbox key={i} checked={ticks.has(i)} onChange={() => toggleOne(i)} label={i} />
                  ))}
                </Box>
              </Collapse>
            </Box>
          );
        })}
      </Box>
    </Dialog>
  );
}
