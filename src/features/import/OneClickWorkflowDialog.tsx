import { Box } from '@mui/material';
import { useEffect, useState } from 'react';
import { GENRES, type Genre } from '../../app/data/albums';
import { useAppStore } from '../../app/store/useAppStore';
import { Button, Dialog, Icon, IconButton, Select, Switch, Text, c, radius, space, stroke, t, type IconName } from '../../design-system';

const STEPS: { key: string; icon: IconName; summary: string }[] = [
  { key: 'Culling', icon: 'scissors', summary: 'Auto Target • Standard' },
  { key: 'Editing', icon: 'sliders-horizontal', summary: 'Tropical Sorbet • AI Crop • AI Straighten • AI Mask' },
  { key: 'Retouching', icon: 'user-focus', summary: 'Subject Sync' },
  { key: 'Export', icon: 'export', summary: 'Export to Folder' },
];

/** One Click Workflow: switch steps on/off and start. Nothing actually processes. */
export function OneClickWorkflowDialog() {
  const { open, genre: initialGenre } = useAppStore((s) => s.oneClick);
  const close = useAppStore((s) => s.closeOneClick);
  const showToast = useAppStore((s) => s.showToast);
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [genre, setGenre] = useState<Genre>('weddings');

  useEffect(() => {
    if (open) {
      setOn(Object.fromEntries(STEPS.map((s) => [s.key, true])));
      setGenre(initialGenre ?? 'weddings');
    }
  }, [open, initialGenre]);

  const anyOn = Object.values(on).some(Boolean);

  return (
    <Dialog
      open={open}
      onClose={close}
      width="compact"
      title={<Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: space(8) }}><Icon name="lightning" size="l" filled color={t('ui-brand-gradient-start')} />One Click Workflow</Box>}
      subtitle="Cull, edit, retouch and export the whole album in one go."
      footer={
        <>
          <Button variant="secondary" size={32} onClick={close}>Cancel</Button>
          <Button variant="primary" size={32} startIcon="play" disabled={!anyOn} onClick={() => { close(); showToast('One Click started'); }}>
            Start Now
          </Button>
        </>
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(12), pt: space(4) }}>
        <Select<Genre> label="Genre" fullWidth size={32} value={genre} onChange={setGenre} options={GENRES.map((g) => ({ value: g.value, label: g.label, icon: g.icon }))} />
        <Box sx={{ border: `${stroke(2)} solid ${c('c-divider')}`, borderRadius: radius('xl'), overflow: 'hidden' }}>
          {STEPS.map((s, i) => (
            <Box
              key={s.key}
              sx={{
                display: 'flex', alignItems: 'center', gap: space(12), p: space(12),
                borderTop: i ? `${stroke(2)} solid ${c('c-divider')}` : 'none', opacity: on[s.key] ? 1 : 0.5, transition: 'opacity .2s',
              }}
            >
              <Box sx={{ width: 32, height: 32, borderRadius: radius('lg'), backgroundColor: t('ui-surface-3'), display: 'flex', alignItems: 'center', justifyContent: 'center', color: t('ui-type-1'), flexShrink: 0 }}>
                <Icon name={s.icon} size="m" />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Text variant="label-13m" color="ui-type-0" component="div">{s.key}</Text>
                <Text variant="body-12r" color="ui-type-3" component="div" truncate>{s.summary}</Text>
              </Box>
              <IconButton icon="pencil-simple" label={`${s.key} settings`} onClick={() => showToast(`Opens ${s.key} settings`)} />
              <Switch checked={!!on[s.key]} onChange={(v) => setOn({ ...on, [s.key]: v })} ariaLabel={`${s.key} step`} />
            </Box>
          ))}
        </Box>
      </Box>
    </Dialog>
  );
}
