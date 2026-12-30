/** Tethering panel: camera status, capture settings, Capture button and shot count. */
import { Box } from '@mui/material';
import { useState } from 'react';
import { Button, PanelSection, Select, space, Switch, t, textStyle } from '../../../../design-system';
import { useWorkspaceStore } from '../../../../app/store/useWorkspaceStore';

export function TetheringPanel() {
  const shots = useWorkspaceStore((s) => s.photos.length);
  const capture = useWorkspaceStore((s) => s.capture);
  const [autoEdit, setAutoEdit] = useState(true);
  const [profile, setProfile] = useState('My Style 3');
  const stat = (label: string, value: string) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px', p: space(8), borderRadius: 'var(--ui-rounded-md)', bgcolor: t('ui-surface-2') }}>
      <Box sx={{ ...textStyle('label-10m'), color: t('ui-type-3') }}>{label}</Box>
      <Box sx={{ ...textStyle('label-13m'), color: t('ui-type-0') }}>{value}</Box>
    </Box>
  );
  return (
    <Box>
      <PanelSection title="Camera">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), ...textStyle('label-13m'), color: t('ui-type-1') }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: t('ui-type-accent--default--success') }} />
          Canon EOS R6 Mark II
        </Box>
        <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3') }}>Connected via USB-C · Battery 78%</Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: space(4) }}>
          {stat('ISO', '400')}
          {stat('Shutter', '1/250')}
          {stat('Aperture', 'f/2.8')}
          {stat('WB', 'Auto')}
        </Box>
      </PanelSection>
      <PanelSection title="Live Edits">
        <Switch label="Apply AI Profile to new shots" labelPlacement="start" checked={autoEdit} onChange={setAutoEdit} />
        <Select value={profile} disabled={!autoEdit} options={['My Style 3', 'True to Life', 'Tropical Sorbet'].map((v) => ({ value: v, label: v }))} onChange={setProfile} fullWidth />
      </PanelSection>
      <PanelSection title="Session" last>
        <Box sx={{ ...textStyle('body-13r'), color: t('ui-type-2') }}>{shots} shot{shots === 1 ? '' : 's'} captured</Box>
        <Button variant="primary" size={32} startIcon="aperture" fullWidth onClick={capture}>Capture</Button>
      </PanelSection>
    </Box>
  );
}
