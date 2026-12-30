/** Object Removal: manual patch (click the photo) + auto-remove distractions. Patches are pins on the canvas. */
import { Box } from '@mui/material';
import { useState } from 'react';
import { Checkbox, PanelSection, Slider, space, t, Tag, textStyle } from '../../../../design-system';
import { hash } from '../../../../app/lib/hash';
import { useWorkspaceStore } from '../../../../app/store/useWorkspaceStore';

const TYPES = [['exit-signs', 'Exit Signs'], ['fire-alarms', 'Fire Alarms'], ['sockets', 'Sockets'], ['thermostats', 'Thermostats'], ['garbage-cans', 'Garbage Cans'], ['cables', 'Cables']] as const;

export function ObjectRemovalPanel() {
  const id = useWorkspaceStore((s) => s.currentId);
  const edits = useWorkspaceStore((s) => s.edits[s.currentId]);
  const setEdit = useWorkspaceStore((s) => s.setEdit);
  const [brush, setBrush] = useState(40);
  const patches = Object.keys(edits ?? {}).filter((k) => k.startsWith('removal:patch:')).length;
  return (
    <Box>
      <PanelSection title="Manual Patch">
        <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>Click on the photo to remove an object.</Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: '96px 1fr 40px', alignItems: 'center', columnGap: space(10), ...textStyle('12-r'), color: t('ui-type-3') }}>
          <span>Brush Size</span>
          <Slider value={brush} min={5} max={200} onChange={setBrush} aria-label="Brush size" />
          <Box sx={{ textAlign: 'right' }}>{brush}</Box>
        </Box>
        <Box sx={{ ...textStyle('12-r'), color: t('ui-type-2') }}>{patches} patch{patches === 1 ? '' : 'es'} on this photo</Box>
      </PanelSection>
      <PanelSection title="Auto Remove Distractions" adornment={<Tag size="xs" variant="warning" backgroundStyle="color">Beta</Tag>} last>
        {TYPES.map(([k, l]) => {
          const found = hash(`${id}:${k}`) % 4;
          return (
            <Box key={k} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Checkbox
                label={l}
                checked={edits?.[`removal:${k}`] === 1}
                disabled={!found}
                onChange={(v) => setEdit([id], `removal:${k}`, v ? 1 : undefined, `Remove : ${l}`)}
              />
              <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>{found || '–'}</Box>
            </Box>
          );
        })}
      </PanelSection>
    </Box>
  );
}
