import { Box, ButtonBase, Collapse } from '@mui/material';
import { useEffect, useState } from 'react';
import {
  Button, Checkbox, Dialog, Icon, radius, Select, Slider, space, stroke, Switch, t, Tag, textStyle, type IconName,
} from '../../../design-system';
import { useWorkspaceStore, type CullMode } from '../../../app/store/useWorkspaceStore';

const PROFILES = ['Portrait & Headshots', 'Wedding & Engagement', 'Sports & Action', 'Landscape', 'Event'].map((v) => ({ value: v, label: v }));

function ScaleSlider({ label, value, onChange, words }: { label: string; value: number; onChange: (v: number) => void; words: [string, string, string] }) {
  const idx = value < 33 ? 0 : value > 66 ? 2 : 1;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(8) }}>
      <Box sx={{ ...textStyle('12-m'), color: t('ui-type-1') }}>{label}</Box>
      <Slider value={value} onChange={onChange} accent aria-label={label} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', ...textStyle('11-sb', { uppercase: true }) }}>
        {words.map((w, i) => (
          <Box key={w} component="span" sx={{ color: i === idx ? t('ui-type-0') : t('ui-type-3') }}>{w}</Box>
        ))}
      </Box>
    </Box>
  );
}

function ModeCard({ kicker, title, body, cta, primary, recommended, onClick, art }: {
  kicker: string; title: string; body: string; cta: string; primary?: boolean; recommended?: boolean; onClick: () => void; art: IconName;
}) {
  return (
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: space(10), p: space(16), borderRadius: radius('xl'), bgcolor: t('ui-surface-2'), border: `${stroke(2)} solid ${t('ui-edge-6')}` }}>
      <Box sx={{ height: 120, borderRadius: radius('lg'), bgcolor: t('ui-surface-3'), display: 'flex', alignItems: 'center', justifyContent: 'center', color: t('ui-type-2') }}>
        <Icon name={art} size="xl" />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8) }}>
        <Box sx={{ ...textStyle('11-sb', { uppercase: true }), color: t('ui-type-3') }}>{kicker}</Box>
        {recommended && <Tag size="xs" variant="success" backgroundStyle="color">Recommended</Tag>}
      </Box>
      <Box sx={{ ...textStyle('14-sb'), color: t('ui-type-0') }}>{title}</Box>
      <Box sx={{ ...textStyle('12-r'), color: t('ui-type-2'), flex: 1 }}>{body}</Box>
      <Button variant={primary ? 'primary' : 'secondary'} size="md" fullWidth onClick={onClick}>{cta}</Button>
    </Box>
  );
}

/** Choose Assisted vs Automated, then set preferences and start. */
export function CullSettingsModal() {
  const open = useWorkspaceStore((s) => s.modals.cullSettings);
  const close = useWorkspaceStore((s) => s.closeModal);
  const startCull = useWorkspaceStore((s) => s.startCull);
  const [step, setStep] = useState<'choose' | CullMode>('choose');
  const [save, setSave] = useState(false);
  const [profile, setProfile] = useState('Wedding & Engagement');
  const [amount, setAmount] = useState(50);
  const [customise, setCustomise] = useState(true);
  const [xmp, setXmp] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep('choose');
  }, [open]);
  const pick = (m: CullMode) => {
    setProfile(m === 'assisted' ? 'Portrait & Headshots' : 'Wedding & Engagement');
    setAmount(50);
    setStep(m);
  };
  const onClose = () => close('cullSettings');

  if (step === 'choose') {
    return (
      <Dialog open={open} onClose={onClose} title="Choose how to cull" size="md" closeOnEscape={false}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: space(12) }}>
          <ModeCard
            kicker="AI Assisted Cull"
            title="You Make Selections With AI Assistance"
            body="Aftershoot identifies Key Faces and groups duplicates, while you make the selections yourself."
            cta="Start AI Assisted Cull"
            art="circles-three-plus"
            onClick={() => pick('assisted')}
          />
          <ModeCard
            kicker="AI Automated Cull"
            recommended
            primary
            title="AI Selects Your Best Shots"
            body="Aftershoot filters blurs, closed eyes, and duplicates, then rates images so you can review and select them faster."
            cta="Start AI Automated Cull"
            art="sparkle"
            onClick={() => pick('automated')}
          />
        </Box>
        <Box sx={{ mt: space(12) }}>
          <Checkbox checked={save} onChange={setSave} label="Save Preferences" />
        </Box>
      </Dialog>
    );
  }

  const automated = step === 'automated';
  return (
    <Dialog
      open={open}
      onClose={onClose}
      onBack={() => setStep('choose')}
      title={automated ? 'AI Automated Cull Settings' : 'AI Assisted Cull Preferences'}
      size="xs"
      closeOnEscape={false}
      footer={<Button variant="primary" onClick={() => startCull(step)}>{automated ? 'Start Culling' : 'Start Cull'}</Button>}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(20) }}>
        <Select label="Cull profile" fullWidth value={profile} onChange={setProfile} options={PROFILES} />
        <ScaleSlider
          label={automated ? '5★ Amount of Selected Photos' : 'Duplicate Photo Groups'}
          value={amount}
          onChange={setAmount}
          words={automated ? ['Few', 'Standard', 'More'] : ['Small', 'Standard', 'Large']}
        />
        {automated && (
          <Box>
            <ButtonBase onClick={() => setCustomise((v) => !v)} sx={{ gap: space(4), ...textStyle('12-m'), color: t('ui-type-1') }}>
              <Icon name="caret-down" size="m" style={{ transform: customise ? 'none' : 'rotate(-90deg)', transition: 'transform .2s' }} />
              Customise
            </ButtonBase>
            <Collapse in={customise}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(12), pt: space(12) }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ ...textStyle('12-r'), color: t('ui-type-2') }}>Stars & Colors</Box>
                  <Button variant="text" size="xs" suffixIcon="caret-right">Update</Button>
                </Box>
                <Switch checked={xmp} onChange={setXmp} label="Overwrite image ratings XMP" labelPlacement="start" />
              </Box>
            </Collapse>
          </Box>
        )}
      </Box>
    </Dialog>
  );
}
