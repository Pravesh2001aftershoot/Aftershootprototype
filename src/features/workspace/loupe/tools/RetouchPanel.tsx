/** Retouching: preset, subject chips, skin / face / eyes sliders. Stored only (the photo does not change). */
import { Box, ButtonBase } from '@mui/material';
import { useState } from 'react';
import { c, PanelSection, radius, Select, space, t, textStyle } from '../../../../design-system';
import { PEOPLE } from '../../../../app/data/photos';
import { useCurrentPhoto } from '../../../../app/store/selectors';
import { useWorkspaceStore } from '../../../../app/store/useWorkspaceStore';
import { EditSlider } from '../EditSlider';

const GROUPS: [string, [string, string][]][] = [
  ['Skin', [['smoothen', 'Smoothen'], ['acne', 'Acne'], ['blemish', 'Blemish'], ['even-tone', 'Even Tone']]],
  ['Face', [['wrinkles', 'Wrinkles'], ['dark-circles', 'Dark Circles'], ['shine', 'Shine'], ['dodge-burn', 'Dodge & Burn']]],
  ['Eyes & Teeth', [['eye-brighten', 'Eye Brighten'], ['eye-cleanup', 'Eye Cleanup'], ['teeth-whiten', 'Teeth Whiten']]],
];
const PRESETS = ['Natural Retouch', 'Student Portraits', 'Soft Glow'];

export function RetouchPanel() {
  const photo = useCurrentPhoto();
  const id = useWorkspaceStore((s) => s.currentId);
  const preset = useWorkspaceStore((s) => s.edits[s.currentId]?.['retouch:preset'] as string | undefined);
  const setEdit = useWorkspaceStore((s) => s.setEdit);
  const people = photo?.people ?? [];
  const [subject, setSubject] = useState<number | 'all'>('all');
  const prefix = subject === 'all' ? 'retouch:' : `retouch:p${subject}:`;
  return (
    <Box>
      <PanelSection title="Retouch Preset">
        <Select
          value={preset ?? null}
          placeholder="Select Retouch Preset"
          options={PRESETS.map((v) => ({ value: v, label: v }))}
          onChange={(v) => setEdit([id], 'retouch:preset', v, `Retouch Preset : ${v}`)}
          fullWidth
        />
      </PanelSection>
      <PanelSection title="Subjects">
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: space(6) }}>
          {(['all', ...people] as const).map((p) => {
            const sel = subject === p;
            return (
              <ButtonBase
                key={String(p)}
                onClick={() => setSubject(p as number | 'all')}
                aria-pressed={sel}
                sx={{
                  height: 28, px: space(10), gap: space(6), borderRadius: radius('full'), ...textStyle('label-12m'),
                  bgcolor: sel ? c('c-filter-surface-active') : t('ui-surface-2'), color: sel ? t('ui-type-0') : t('ui-type-2'),
                  border: `var(--ui-stroke-2) solid ${sel ? c('c-filter-edge-active') : 'transparent'}`,
                }}
              >
                {p !== 'all' && (
                  <Box component="span" sx={{ width: 18, height: 18, borderRadius: '50%', bgcolor: t('ui-surface-3'), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>
                    {PEOPLE[p as number][0]}
                  </Box>
                )}
                {p === 'all' ? 'All Subjects' : PEOPLE[p as number]}
              </ButtonBase>
            );
          })}
        </Box>
        {people.length === 0 && <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3') }}>No faces found in this photo.</Box>}
      </PanelSection>
      {GROUPS.map(([title, sliders], i) => (
        <PanelSection key={title} title={title} last={i === GROUPS.length - 1}>
          {sliders.map(([k, l]) => (
            <EditSlider key={`${prefix}${k}`} editKey={`${prefix}${k}`} label={l} min={0} max={100} />
          ))}
        </PanelSection>
      ))}
    </Box>
  );
}
