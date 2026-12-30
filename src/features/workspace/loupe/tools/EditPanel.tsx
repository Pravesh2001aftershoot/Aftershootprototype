/** Manual Editing panel: selector rows + White Balance, Light, Presence, Color Mixer, Color Grading, Detail, Calibration. */
import { Box } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { IconButton, p, PanelSection, SegmentedTabs, Select, space, t, textStyle } from '../../../../design-system';
import { useWorkspaceStore } from '../../../../app/store/useWorkspaceStore';
import { EditSlider } from '../EditSlider';

const HUE = `linear-gradient(90deg, ${p('ui-color-red-500')}, ${p('ui-color-yellow-400')}, ${p('ui-color-green-500')}, ${p('ui-color-sky-400')}, ${p('ui-color-blue-500')}, ${p('ui-color-fuchsia-500')}, ${p('ui-color-red-500')})`;
const TEMP = `linear-gradient(90deg, ${p('ui-color-blue-500')}, ${p('ui-color-grey-200')}, ${p('ui-color-amber-400')})`;
const TINT = `linear-gradient(90deg, ${p('ui-color-green-500')}, ${p('ui-color-grey-200')}, ${p('ui-color-fuchsia-500')})`;
const COLORS = [
  ['red', 'Red', 'ui-color-red-500'], ['orange', 'Orange', 'ui-color-orange-500'], ['yellow', 'Yellow', 'ui-color-yellow-400'],
  ['green', 'Green', 'ui-color-green-500'], ['aqua', 'Aqua', 'ui-color-teal-400'], ['blue', 'Blue', 'ui-color-blue-500'],
  ['purple', 'Purple', 'ui-color-purple-500'], ['magenta', 'Magenta', 'ui-color-fuchsia-500'],
] as const;

const WB: Record<string, [number, number] | null> = {
  'As Shot': null, Auto: [5200, 10], Daylight: [5500, 10], Cloudy: [6500, 14], Shade: [7500, 16], Tungsten: [2850, 0], Custom: null,
};
const COLOR_PROFILES = ['Adobe Portrait', 'Adobe Standard', 'Adobe Vivid', 'Camera Standard'];
const AI_PROFILES = ['My Style 3', 'My Style 4', 'True to Life', 'Tropical Sorbet', 'Brownies', 'Crispy Cream', 'Portra 400 by Maya Lin', 'Fuji 400H by Mark Cole'];
const PRESETS = ['Warm Glow', 'Clean Bright', 'Moody Film', 'Soft Pastel', 'B&W Classic', 'Golden Hour'];

const LIGHT = [['exposure', 'Exposure'], ['contrast', 'Contrast'], ['highlights', 'Highlights'], ['shadows', 'Shadows'], ['whites', 'Whites'], ['blacks', 'Blacks']] as const;
const PRESENCE = [['texture', 'Texture'], ['clarity', 'Clarity'], ['dehaze', 'Dehaze'], ['vibrance', 'Vibrance'], ['saturation', 'Saturation']] as const;

function SectionActions({ keys }: { keys: string[] }) {
  const id = useWorkspaceStore((s) => s.currentId);
  const has = useWorkspaceStore((s) => keys.some((k) => s.edits[s.currentId]?.[k] !== undefined));
  return (
    <>
      <IconButton icon="eye" label="Toggle visibility" size={20} iconSize="s" />
      <IconButton icon="arrow-counter-clockwise" label="Reset section" size={20} iconSize="s" disabled={!has} sx={{ opacity: has ? 1 : 0.4 }} onClick={() => useWorkspaceStore.getState().resetKeys([id], keys)} />
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '96px 1fr', alignItems: 'center', columnGap: space(10), ...textStyle('body-12r'), color: t('ui-type-3') }}>
      <span>{label}</span>
      {children}
    </Box>
  );
}

export function EditPanel() {
  const id = useWorkspaceStore((s) => s.currentId);
  const edits = useWorkspaceStore((s) => s.edits[s.currentId]);
  const setEdit = useWorkspaceStore((s) => s.setEdit);
  const [mixer, setMixer] = useState<'hue' | 'sat' | 'lum'>('hue');
  const [range, setRange] = useState<'shadows' | 'midtones' | 'highlights' | 'global'>('midtones');
  const str = (k: string) => (typeof edits?.[k] === 'string' ? (edits[k] as string) : null);

  const lightKeys = LIGHT.map(([k]) => `edit:${k}`);
  const presenceKeys = PRESENCE.map(([k]) => `edit:${k}`);
  const mixerKeys = (['hue', 'sat', 'lum'] as const).flatMap((m) => COLORS.map(([c]) => `edit:mixer-${m}-${c}`));
  const gradeKeys = ['shadows', 'midtones', 'highlights', 'global'].flatMap((r) => ['hue', 'sat', 'lum'].map((x) => `edit:grade-${r}-${x}`)).concat(['edit:grade-blending', 'edit:grade-balance']);
  const detailKeys = ['amount', 'radius', 'detail', 'masking', 'nr-lum', 'nr-color'].map((k) => `edit:sharp-${k}`);
  const calKeys = ['edit:cal-shadow-tint', ...['red', 'green', 'blue'].flatMap((c) => [`edit:cal-${c}-hue`, `edit:cal-${c}-sat`])];

  return (
    <Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(8), py: space(10), borderBottom: 'var(--ui-stroke-2) solid var(--c-divider)' }}>
        <Row label="Color Profile">
          <Select value={str('colorProfile') ?? 'Adobe Portrait'} options={COLOR_PROFILES.map((v) => ({ value: v, label: v }))} onChange={(v) => setEdit([id], 'colorProfile', v === 'Adobe Portrait' ? undefined : v, `Color Profile : ${v}`)} fullWidth size={24} />
        </Row>
        <Row label="AI Profiles">
          <Select appearance="link" placeholder="Select AI Profile" value={str('profile')} options={[...AI_PROFILES.map((v) => ({ value: v, label: v })), { value: '__none', label: 'None' }]} onChange={(v) => setEdit([id], 'profile', v === '__none' ? undefined : v, `AI Profile : ${v}`)} menuWidth={240} size={24} />
        </Row>
        <Row label="Presets">
          <Select appearance="link" placeholder="Select Preset" value={str('preset')} options={[...PRESETS.map((v) => ({ value: v, label: v })), { value: '__none', label: 'None' }]} onChange={(v) => setEdit([id], 'preset', v === '__none' ? undefined : v, `Preset : ${v}`)} menuWidth={220} size={24} />
        </Row>
      </Box>

      <PanelSection title="White Balance" actions={<SectionActions keys={['edit:temp', 'edit:tint', 'wbProfile']} />}>
        <Row label="WB Profile">
          <Select
            value={str('wbProfile') ?? 'As Shot'}
            options={Object.keys(WB).map((v) => ({ value: v, label: v }))}
            onChange={(v) => {
              setEdit([id], 'wbProfile', v === 'As Shot' ? undefined : v, `WB Profile : ${v}`);
              const pair = WB[v];
              if (pair && edits?.['edit:temp'] === undefined && edits?.['edit:tint'] === undefined) {
                setEdit([id], 'edit:temp', pair[0]);
                setEdit([id], 'edit:tint', pair[1]);
              }
            }}
            fullWidth
            size={24}
          />
        </Row>
        <EditSlider editKey="edit:temp" label="Temperature" min={2000} max={10000} step={50} defaultValue={5000} gradient={TEMP} format={(v) => `${v}`} />
        <EditSlider editKey="edit:tint" label="Tint" min={-100} max={100} step={2} defaultValue={10} gradient={TINT} />
      </PanelSection>

      <PanelSection title="Light" actions={<SectionActions keys={lightKeys} />}>
        {LIGHT.map(([k, l]) => <EditSlider key={k} editKey={`edit:${k}`} label={l} step={2} />)}
      </PanelSection>

      <PanelSection title="Presence" actions={<SectionActions keys={presenceKeys} />}>
        {PRESENCE.map(([k, l]) => <EditSlider key={k} editKey={`edit:${k}`} label={l} step={2} />)}
      </PanelSection>

      <PanelSection title="Color Mixer" defaultOpen={false} actions={<SectionActions keys={mixerKeys} />}>
        <SegmentedTabs value={mixer} onChange={setMixer} variant="caps" size={24} fullWidth options={[{ value: 'hue', label: 'Hue' }, { value: 'sat', label: 'Saturation' }, { value: 'lum', label: 'Luminance' }]} />
        {COLORS.map(([k, l, col]) => (
          <EditSlider
            key={`${mixer}-${k}`}
            editKey={`edit:mixer-${mixer}-${k}`}
            label={l}
            step={2}
            gradient={mixer === 'hue' ? HUE : `linear-gradient(90deg, ${mixer === 'sat' ? p('ui-color-grey-500') : p('ui-color-grey-900')}, ${p(col)})`}
          />
        ))}
      </PanelSection>

      <PanelSection title="Color Grading" defaultOpen={false} actions={<SectionActions keys={gradeKeys} />}>
        <SegmentedTabs value={range} onChange={setRange} size={24} fullWidth options={[{ value: 'global', label: 'Global' }, { value: 'shadows', label: 'Shadows' }, { value: 'midtones', label: 'Mid' }, { value: 'highlights', label: 'Highs' }]} />
        <EditSlider key={`${range}-h`} editKey={`edit:grade-${range}-hue`} label="Hue" gradient={HUE} step={2} />
        <EditSlider key={`${range}-s`} editKey={`edit:grade-${range}-sat`} label="Saturation" step={2} />
        <EditSlider key={`${range}-l`} editKey={`edit:grade-${range}-lum`} label="Luminance" step={2} />
        <EditSlider editKey="edit:grade-blending" label="Blending" step={2} />
        <EditSlider editKey="edit:grade-balance" label="Balance" step={2} />
      </PanelSection>

      <PanelSection title="Detail" defaultOpen={false} actions={<SectionActions keys={detailKeys} />}>
        <EditSlider editKey="edit:sharp-amount" label="Sharpening" step={2} />
        <EditSlider editKey="edit:sharp-radius" label="Radius" step={2} disabled={!edits?.['edit:sharp-amount']} />
        <EditSlider editKey="edit:sharp-detail" label="Detail" step={2} disabled={!edits?.['edit:sharp-amount']} />
        <EditSlider editKey="edit:sharp-masking" label="Masking" step={2} disabled={!edits?.['edit:sharp-amount']} />
        <EditSlider editKey="edit:sharp-nr-lum" label="Noise · Luma" step={2} />
        <EditSlider editKey="edit:sharp-nr-color" label="Noise · Color" step={2} />
      </PanelSection>

      <PanelSection title="Calibration" defaultOpen={false} last actions={<SectionActions keys={calKeys} />}>
        <EditSlider editKey="edit:cal-shadow-tint" label="Shadows Tint" gradient={TINT} step={2} />
        {(['red', 'green', 'blue'] as const).map((col) => (
          <Box key={col} sx={{ display: 'contents' }}>
            <EditSlider editKey={`edit:cal-${col}-hue`} label={`${col[0].toUpperCase()}${col.slice(1)} Hue`} gradient={HUE} step={2} />
            <EditSlider editKey={`edit:cal-${col}-sat`} label={`${col[0].toUpperCase()}${col.slice(1)} Sat.`} step={2} />
          </Box>
        ))}
      </PanelSection>
    </Box>
  );
}
