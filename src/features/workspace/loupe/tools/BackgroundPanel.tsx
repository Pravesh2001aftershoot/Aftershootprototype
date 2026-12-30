/** Background Changer: backdrop swatches, intensity, AI shadows. Stored only. */
import { Box, ButtonBase } from '@mui/material';
import { p, PanelSection, radius, space, Switch, t, type L0Token } from '../../../../design-system';
import { useWorkspaceStore } from '../../../../app/store/useWorkspaceStore';
import { EditSlider } from '../EditSlider';

const BACKDROPS: [string, L0Token, L0Token][] = [
  ['Studio Grey', 'ui-color-grey-500', 'ui-color-grey-800'],
  ['Warm Paper', 'ui-color-amber-100', 'ui-color-amber-300'],
  ['Ocean', 'ui-color-sky-300', 'ui-color-blue-700'],
  ['Forest', 'ui-color-emerald-400', 'ui-color-emerald-800'],
  ['Blush', 'ui-color-pink-200', 'ui-color-rose-400'],
  ['Night', 'ui-color-indigo-700', 'ui-color-grey-1000'],
  ['White', 'ui-color-grey-0', 'ui-color-grey-150'],
  ['Black', 'ui-color-grey-850', 'ui-color-grey-1000'],
];

export function BackgroundPanel() {
  const id = useWorkspaceStore((s) => s.currentId);
  const edits = useWorkspaceStore((s) => s.edits[s.currentId]);
  const setEdit = useWorkspaceStore((s) => s.setEdit);
  const current = edits?.['bg:backdrop'] as string | undefined;
  return (
    <Box>
      <PanelSection title="Backdrop">
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: space(6) }}>
          {BACKDROPS.map(([name, a, b]) => {
            const sel = current === name;
            return (
              <ButtonBase
                key={name}
                aria-label={name}
                aria-pressed={sel}
                title={name}
                onClick={() => setEdit([id], 'bg:backdrop', sel ? undefined : name, `Background : ${name}`)}
                sx={{
                  aspectRatio: '1', borderRadius: radius('lg'), background: `radial-gradient(circle at 40% 35%, ${p(a)}, ${p(b)})`,
                  boxShadow: sel ? `0 0 0 2px ${t('ui-edge-0')}` : `inset 0 0 0 1px ${t('ui-edge-6')}`,
                }}
              />
            );
          })}
        </Box>
      </PanelSection>
      <PanelSection title="Adjust" last>
        <EditSlider editKey="bg:intensity" label="Intensity" min={0} max={100} defaultValue={50} />
        <Switch label="AI Shadows" labelPlacement="start" checked={edits?.['bg:shadows'] === 1} onChange={(v) => setEdit([id], 'bg:shadows', v ? 1 : undefined, `AI Shadows : ${v ? 'On' : 'Off'}`)} />
      </PanelSection>
    </Box>
  );
}
