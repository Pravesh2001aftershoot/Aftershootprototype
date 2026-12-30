import { Box } from '@mui/material';
import { create } from 'zustand';
import {
  Button, IconButton, MenuItem, PanelSection, Select, Slider, space, Switch, t, textStyle, type SelectOption,
} from '../../../design-system';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { PanelHeading, RunCard } from './AICullingPanel';

export const AI_PROFILE_OPTIONS: SelectOption[] = [
  { value: 'Crop & Straighten only', label: 'Crop & Straighten only', icon: 'crop' },
  ...['My Style 3', 'My Style 4', 'My Style 9', 'My Style 10'].map((v) => ({ value: v, label: v, group: 'Instant Profile' })),
  ...['Graicard', 'True to Life', 'Brownies', 'Crispy Cream', 'Leo by Esteban Ruiz', 'Portra 400 by Maya Lin', 'Fuji 400H by Mark Cole'].map((v) => ({ value: v, label: v, group: 'Downloaded' })),
  ...['Soft Film (JPEG)', 'Clean Pop (JPEG)', 'Moody Matte (JPEG)'].map((v) => ({ value: v, label: v, group: 'JPEG Profiles', disabled: true, hint: 'RAW only' })),
];

/** Edit preferences carry over between albums within a page load. */
interface EditPrefs {
  profile: string;
  colorProfile: string;
  cropping: boolean;
  cropStyle: string;
  cropRatio: string;
  straighten: boolean;
  masking: boolean;
  maskType: string;
  feather: number;
  set: (p: Partial<Omit<EditPrefs, 'set'>>) => void;
}
export const useEditPrefs = create<EditPrefs>((set) => ({
  profile: 'My Style 3',
  colorProfile: 'Adobe Color',
  cropping: true,
  cropStyle: 'general-loose',
  cropRatio: '2:3',
  straighten: true,
  masking: true,
  maskType: 'subject',
  feather: 50,
  set: (p) => set(p),
}));

const QUICK_GROUPS = [
  { title: 'White Balance', keys: [{ key: 'temp', label: 'Temperature', base: 5000, step: 50, min: 2000, max: 10000 }, { key: 'tint', label: 'Tint', base: 10, step: 1 }] },
  {
    title: 'Presence',
    keys: ['exposure', 'contrast', 'highlights', 'shadows', 'blacks', 'whites'].map((k) => ({ key: k, label: k[0].toUpperCase() + k.slice(1), base: 0, step: 1 })),
  },
] as { title: string; keys: { key: string; label: string; base: number; step: number; min?: number; max?: number }[] }[];

function QuickEdits() {
  const selection = useWorkspaceStore((s) => s.selection);
  const currentId = useWorkspaceStore((s) => s.currentId);
  const edits = useWorkspaceStore((s) => s.edits[s.currentId]);
  const nudge = useWorkspaceStore((s) => s.nudgeEdit);
  const reset = useWorkspaceStore((s) => s.resetEdits);
  const setBefore = useWorkspaceStore((s) => s.setBefore);
  const before = useWorkspaceStore((s) => s.before);
  const ids = selection.length ? selection : [currentId];
  return (
    <>
      {QUICK_GROUPS.map((g) => (
        <PanelSection
          key={g.title}
          title={g.title}
          actions={
            <>
              <IconButton icon={before ? 'eye-slash' : 'eye'} label="Toggle visibility" onClick={() => setBefore(!before)} />
              <IconButton
                icon="arrow-counter-clockwise"
                label="Reset section"
                onClick={() => g.keys.forEach((k) => reset(ids, `edit:${k.key}`))}
              />
            </>
          }
        >
          {g.keys.map((k) => {
            const v = edits?.[`edit:${k.key}`];
            const val = typeof v === 'number' ? v : k.base;
            const show = k.key === 'temp' ? `${val}K` : k.key === 'tint' ? `${val > 0 ? '+' : ''}${val}` : `${val > 0 ? '+' : ''}${val}`;
            return (
              <Box key={k.key} sx={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: space(8) }}>
                <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-2'), display: 'flex', justifyContent: 'space-between', minWidth: 0 }}>
                  <span>{k.label}</span>
                  <Box component="span" sx={{ color: t('ui-type-1'), fontVariantNumeric: 'tabular-nums' }}>{show}</Box>
                </Box>
                <Box sx={{ display: 'flex', gap: '2px' }}>
                  {[-5, -1, 1, 5].map((d) => (
                    <Button
                      key={d}
                      size={24}
                      variant="secondary"
                      sx={{ minWidth: 32, px: space(4) }}
                      onClick={() => nudge(ids, `edit:${k.key}`, d * k.step, { base: k.base, min: k.min ?? -100, max: k.max ?? 100 })}
                    >
                      {d > 0 ? `+${d}` : d}
                    </Button>
                  ))}
                </Box>
              </Box>
            );
          })}
        </PanelSection>
      ))}
    </>
  );
}

export function AIEditingPanel() {
  const aiEdit = useWorkspaceStore((s) => s.aiEdit);
  const photoCount = useWorkspaceStore((s) => s.photos.length);
  const startAiEdit = useWorkspaceStore((s) => s.startAiEdit);
  const openModal = useWorkspaceStore((s) => s.openModal);
  const p = useEditPrefs();
  const cropOnly = p.profile === 'Crop & Straighten only';

  if (aiEdit.status === 'complete') {
    return (
      <>
        <PanelHeading action={<Button variant="ghost" size={24} startIcon="arrow-clockwise" onClick={() => useWorkspaceStore.setState({ aiEdit: { ...aiEdit, status: 'idle' } })}>Restart</Button>}>
          Editing Complete
        </PanelHeading>
        <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-1'), mb: space(4) }}>
          {aiEdit.profile} · {p.colorProfile}
        </Box>
        <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3'), mb: space(8) }}>
          {[p.cropping && `AI Cropping (${p.cropStyle.includes('aggressive') ? 'Aggressive' : 'Loose'}, ${p.cropRatio.replace(':', ' : ')})`, p.straighten && 'AI Straightening', p.masking && 'AI Masking']
            .filter(Boolean)
            .join(' · ')}
        </Box>
        <PanelHeading>Quick Edits</PanelHeading>
        <QuickEdits />
      </>
    );
  }

  return (
    <>
      <PanelHeading>Edit Preferences</PanelHeading>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(12) }}>
        <Select
          label="AI Profile"
          fullWidth
          value={p.profile}
          options={AI_PROFILE_OPTIONS}
          onChange={(v) => p.set({ profile: v })}
          menuWidth={300}
          footer={<MenuItem icon="plus" label="Create or Browse AI Profiles" onClick={() => openModal('editSettings')} />}
        />
        <Box sx={{ display: 'flex', gap: space(8) }}>
          <Button size={28} startIcon="compass" onClick={() => openModal('editSettings')} sx={{ flex: 1 }}>Explore Profiles</Button>
          {!cropOnly && <Button size={28} variant="ghost" startIcon="sliders-horizontal">Customize Profile</Button>}
        </Box>
        {!cropOnly && (
          <Select
            label="Color Profile"
            fullWidth
            value={p.colorProfile}
            onChange={(v) => p.set({ colorProfile: v })}
            options={['Adobe Color', 'Adobe Standard', 'Adobe Portrait', 'Adobe Landscape', 'Camera Matching'].map((v) => ({ value: v, label: v }))}
          />
        )}
        <PanelSection title="AI Cropping" actions={<Switch checked={p.cropping} onChange={(v) => p.set({ cropping: v })} ariaLabel="AI Cropping" />} open={p.cropping}>
          <Box sx={{ display: 'flex', gap: space(8) }}>
            <Select
              fullWidth
              value={p.cropStyle}
              onChange={(v) => p.set({ cropStyle: v })}
              options={[
                { value: 'general-loose', label: 'General - Loose' }, { value: 'general-aggressive', label: 'General - Aggressive' },
                { value: 'portrait-loose', label: 'Portrait - Loose' }, { value: 'portrait-aggressive', label: 'Portrait - Aggressive' },
              ]}
            />
            <Box sx={{ width: 104, flexShrink: 0 }}><Select fullWidth value={p.cropRatio} onChange={(v) => p.set({ cropRatio: v })} options={['Original', '2:3', '4:5', '5:7', '1:1', '16:9'].map((v) => ({ value: v, label: v }))} /></Box>
          </Box>
        </PanelSection>
        <Switch checked={p.straighten} onChange={(v) => p.set({ straighten: v })} label="AI Straightening" labelPlacement="start" />
        <PanelSection title="AI Masking" actions={<Switch checked={p.masking} onChange={(v) => p.set({ masking: v })} ariaLabel="AI Masking" />} open={p.masking} last>
          <Select
            fullWidth
            value={cropOnly ? 'subject' : p.maskType}
            disabled={cropOnly}
            onChange={(v) => p.set({ maskType: v })}
            options={[
              { value: 'subject', label: 'Subject Mask Only' }, { value: 'sky', label: 'Subject + Sky' },
              { value: 'bg', label: 'Subject + Background' }, { value: 'all', label: 'Subject + Sky + Background' },
            ]}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', ...textStyle('body-12r'), color: t('ui-type-2') }}>
            <span>Mask Feathering</span>
            <span>{p.feather < 34 ? 'Sharp' : p.feather > 66 ? 'Soft' : 'Medium'}</span>
          </Box>
          <Slider value={p.feather} onChange={(v) => p.set({ feather: v })} aria-label="Mask feathering" />
        </PanelSection>
      </Box>
      <Box sx={{ position: 'sticky', bottom: 0, pt: space(12), pb: space(4), bgcolor: 'var(--c-panel-surface)' }}>
        <RunCard
          icon="magic-wand"
          title="AI Edit"
          body={`Apply ${p.profile} to every photo in this album.`}
          cta={`Edit ${photoCount} Photos`}
          running={aiEdit.status === 'running'}
          runningLabel="Editing…"
          onStart={() => startAiEdit(p.profile)}
        />
      </Box>
    </>
  );
}
