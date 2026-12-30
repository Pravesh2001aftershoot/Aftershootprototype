import { Box, ButtonBase } from '@mui/material';
import { useEffect, useState } from 'react';
import {
  Button, Dialog, Icon, IconButton, radius, Select, SegmentedTabs, space, stroke, Switch, t, Tag, TextField, textStyle, type IconName,
} from '../../../design-system';
import { useCurrentPhoto } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { useEditPrefs } from '../panels/AIEditingPanel';

type Step = 'choose' | 'explore' | 'instant' | 'settings';

/** Pre-built styles: a name, a CSS look applied to the current photo, and a group. */
const STYLES = [
  { name: 'Lemon Zest', look: 'saturate(1.25) brightness(1.06) sepia(.12)', group: 'Recommended', premium: false },
  { name: 'Bold Punch', look: 'contrast(1.25) saturate(1.35)', group: 'Recommended', premium: false },
  { name: 'Soft Pastel', look: 'brightness(1.12) saturate(.8) contrast(.9)', group: 'Recommended', premium: false },
  { name: 'True Tone', look: 'saturate(1.05)', group: 'Recommended', premium: false },
  { name: 'Cinematic', look: 'contrast(1.15) saturate(.85) hue-rotate(-8deg)', group: 'Recommended', premium: true },
  { name: 'Moody Matte', look: 'contrast(.88) brightness(.95) saturate(.75)', group: 'Recommended', premium: false },
  { name: 'Portra 400 by Maya Lin', look: 'sepia(.18) saturate(1.1) brightness(1.04)', group: 'Creators', premium: true },
  { name: 'Leo by Esteban Ruiz', look: 'contrast(1.1) sepia(.25)', group: 'Creators', premium: true },
  { name: 'Fuji 400H by Mark Cole', look: 'hue-rotate(8deg) saturate(.95) brightness(1.06)', group: 'Creators', premium: false },
  { name: 'Graicard', look: 'grayscale(1) contrast(1.1)', group: 'Creators', premium: false },
];

function ChooseCard({ title, body, cta, onClick, recommended, icon }: { title: string; body: string; cta: string; onClick: () => void; recommended?: boolean; icon: IconName }) {
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: space(10), p: space(16), borderRadius: radius('xl'), bgcolor: t('ui-surface-2'), border: `${stroke(2)} solid ${t('ui-edge-6')}` }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), color: t('ui-type-0') }}>
        <Icon name={icon} size="xl" />
        {recommended && <Tag size="xs" variant="success" backgroundStyle="color">Recommended</Tag>}
      </Box>
      <Box sx={{ ...textStyle('14-sb'), color: t('ui-type-0') }}>{title}</Box>
      <Box sx={{ ...textStyle('12-r'), color: t('ui-type-2'), flex: 1 }}>{body}</Box>
      <Button variant={recommended ? 'primary' : 'secondary'} fullWidth onClick={onClick}>{cta}</Button>
    </Box>
  );
}

/** Edit settings flow: Start Editing → Explore styles / Instant profile → Edit Settings → Start AI Edit. */
export function EditSettingsModal() {
  const open = useWorkspaceStore((s) => s.modals.editSettings);
  const close = useWorkspaceStore((s) => s.closeModal);
  const startAiEdit = useWorkspaceStore((s) => s.startAiEdit);
  const photo = useCurrentPhoto();
  const prefs = useEditPrefs();
  const [step, setStep] = useState<Step>('choose');
  const [from, setFrom] = useState<'explore' | 'instant'>('explore');
  const [chosen, setChosen] = useState<string[]>([]);
  const [instantName, setInstantName] = useState('My Style 1');
  const [profile, setProfile] = useState('Lemon Zest');
  const [straighten, setStraighten] = useState(true);
  const [crop, setCrop] = useState(true);
  const [cropStyle, setCropStyle] = useState<'loose' | 'aggressive'>('loose');
  const [ratio, setRatio] = useState('Default');
  const [masking, setMasking] = useState(false);

  useEffect(() => {
    if (open) {
      setStep('choose');
      setChosen([]);
    }
  }, [open]);
  const onClose = () => close('editSettings');
  const toSettings = (name: string, src: 'explore' | 'instant') => {
    setProfile(name);
    setFrom(src);
    setStep('settings');
  };

  if (step === 'choose') {
    return (
      <Dialog open={open} onClose={onClose} title="Start Editing" size="lg" closeOnEscape={false}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: space(12) }}>
          <ChooseCard icon="compass" recommended title="Browse Pre-built Profiles" body="Pick from looks made by Aftershoot and leading photographers, then customise." cta="Explore" onClick={() => setStep('explore')} />
          <ChooseCard icon="medal" title="Professional AI profile" body="Upload at least 2,500 of your own edited images from Lightroom or Capture One to train a profile on your style." cta="Create" onClick={onClose} />
          <ChooseCard icon="lightning" title="Instant AI Profile" body="Upload your favorite Lightroom preset to create an AI Profile in just a couple of minutes." cta="Create" onClick={() => setStep('instant')} />
        </Box>
      </Dialog>
    );
  }

  if (step === 'explore') {
    const toggle = (n: string) => setChosen((c) => (c.includes(n) ? c.filter((x) => x !== n) : c.length >= 3 ? c : [...c, n]));
    return (
      <Dialog open={open} onClose={onClose} bare size="2xl" closeOnEscape={false} paperSx={{ height: '92vh', bgcolor: 'var(--ui-surface-0)' }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, height: '100%', minHeight: 0 }}>
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', p: space(16), gap: space(12), overflowY: 'auto' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8) }}>
              <IconButton icon="arrow-left" label="Back" size="sm" onClick={() => setStep('choose')} />
              <Box sx={{ ...textStyle('16-sb'), color: t('ui-type-0'), flex: 1 }}>Explore Pre-built AI Styles</Box>
              <IconButton icon="x" label="Close" size="sm" onClick={onClose} />
            </Box>
            {chosen.length === 0 ? (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: space(12) }}>
                <Preview label="Original image" src={photo?.src} />
                <Box sx={{ borderRadius: radius('xl'), border: `${stroke(2)} dashed ${t('ui-edge-5')}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: space(24), textAlign: 'center', gap: space(8), minHeight: 200 }}>
                  <Icon name="square-split-horizontal" size="xl" color={t('ui-type-3')} />
                  <Box sx={{ ...textStyle('14-sb'), color: t('ui-type-1') }}>Compare AI Styles</Box>
                  <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>Choose up to 3 AI Styles from the panel on the right, to compare against your original photo.</Box>
                </Box>
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: space(12) }}>
                <Preview label="Original image" src={photo?.src} />
                {chosen.map((n) => {
                  const st = STYLES.find((x) => x.name === n)!;
                  return (
                    <Preview key={n} label={n} src={photo?.src} filter={st.look} onRemove={() => toggle(n)}>
                      <Button variant="primary" size="sm" onClick={() => toSettings(n, 'explore')}>Download</Button>
                    </Preview>
                  );
                })}
              </Box>
            )}
          </Box>
          <Box sx={{ width: { xs: '100%', md: 360 }, flexShrink: 0, borderLeft: { md: `${stroke(2)} solid ${t('ui-edge-6')}` }, p: space(16), overflowY: 'auto', bgcolor: t('ui-surface-1') }}>
            <Box sx={{ ...textStyle('14-sb'), color: t('ui-type-0') }}>Compare up to 3 Styles</Box>
            <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3'), mb: space(12) }}>{chosen.length} of 3 selected</Box>
            {['Recommended', 'Creators'].map((g) => (
              <Box key={g} sx={{ mb: space(16) }}>
                <Box sx={{ ...textStyle('11-sb', { uppercase: true }), color: t('ui-type-3'), mb: space(8) }}>{g} ({STYLES.filter((s) => s.group === g).length})</Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: space(8) }}>
                  {STYLES.filter((s) => s.group === g).map((s) => {
                    const sel = chosen.includes(s.name);
                    const disabled = !sel && chosen.length >= 3;
                    return (
                      <ButtonBase
                        key={s.name}
                        disabled={disabled}
                        onClick={() => toggle(s.name)}
                        sx={{
                          flexDirection: 'column', alignItems: 'stretch', textAlign: 'left', gap: space(4), p: space(4), borderRadius: radius('lg'),
                          boxShadow: `inset 0 0 0 ${stroke(sel ? 4 : 2)} ${sel ? t('ui-surface-primary') : t('ui-edge-6')}`,
                          opacity: disabled ? 0.4 : 1,
                        }}
                      >
                        <Box sx={{ position: 'relative', aspectRatio: '1.5', overflow: 'hidden', borderRadius: radius('md') }}>
                          {photo && <img src={photo.thumb} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: s.look }} />}
                          {sel && (
                            <Box sx={{ position: 'absolute', top: 4, right: 4, width: 18, height: 18, borderRadius: '50%', bgcolor: t('ui-surface-primary'), color: t('ui-type-white'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Icon name="check" size="s" />
                            </Box>
                          )}
                          {s.premium && <Box sx={{ position: 'absolute', top: 4, left: 4 }}><Icon name="medal" size="m" filled color={t('ui-type-accent--default--warning')} /></Box>}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: space(4) }}>
                          <Box sx={{ ...textStyle('11-m'), color: t('ui-type-1'), flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</Box>
                          <Tag backgroundStyle="color" size="xs">RAW</Tag>
                        </Box>
                      </ButtonBase>
                    );
                  })}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Dialog>
    );
  }

  if (step === 'instant') {
    return (
      <Dialog
        open={open}
        onClose={onClose}
        onBack={() => setStep('choose')}
        title="Name your Instant AI Profile"
        size="sm"
        closeOnEscape={false}
        footer={<Button variant="primary" disabled={!instantName.trim()} onClick={() => toSettings(instantName.trim(), 'instant')}>Next</Button>}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(16) }}>
          <TextField label="Profile name" autoFocus fullWidth value={instantName} onChange={(e) => setInstantName(e.target.value)} size="md" />
          <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>Based on “Warm Film” preset</Box>
        </Box>
      </Dialog>
    );
  }

  const profileOptions = ['Lemon Zest', 'Bold Punch', 'Soft Pastel', 'True Tone', 'Cinematic'];
  if (!profileOptions.includes(profile)) profileOptions.unshift(profile);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit Settings"
      size="xs"
      closeOnEscape={false}
      footer={
        <Button
          variant="primary"
          onClick={() => {
            prefs.set({ profile, straighten, cropping: crop, masking });
            startAiEdit(profile);
          }}
        >
          Start AI Edit
        </Button>
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(16) }}>
        <Button variant="text" size="xs" prefixIcon="caret-left" onClick={() => setStep(from)} sx={{ alignSelf: 'flex-start', ml: `-${space(8)}` }}>
          Back to styles
        </Button>
        <Select
          label={<Box sx={{ display: 'flex', gap: space(6), alignItems: 'center' }}>AI Profile <Tag backgroundStyle="color" size="xs">LrC</Tag><Tag backgroundStyle="color" size="xs">JPEG</Tag></Box>}
          fullWidth
          value={profile}
          onChange={setProfile}
          options={profileOptions.map((v) => ({ value: v, label: v }))}
        />
        <Switch checked={straighten} onChange={setStraighten} label="AI Straighten" labelPlacement="start" />
        <Switch checked={crop} onChange={setCrop} label="AI Crop" labelPlacement="start" />
        {crop && (
          <>
            <Box>
              <Box sx={{ ...textStyle('11-sb', { uppercase: true }), color: t('ui-type-3'), mb: space(6) }}>Crop Style</Box>
              <SegmentedTabs value={cropStyle} onChange={setCropStyle} options={[{ value: 'loose', label: 'Loose' }, { value: 'aggressive', label: 'Aggressive' }]} />
            </Box>
            <Select label="Crop Ratio" fullWidth value={ratio} onChange={setRatio} options={['Default', '3:4', '5:7', '8.5:11', '2:3 / 4:6', '4:5 / 8:10'].map((v) => ({ value: v, label: v }))} />
          </>
        )}
        <Switch checked={masking} onChange={setMasking} label="AI Masking" labelPlacement="start" />
      </Box>
    </Dialog>
  );
}

function Preview({ label, src, filter, onRemove, children }: { label: string; src?: string; filter?: string; onRemove?: () => void; children?: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(6), '&:hover .remove': { opacity: 1 } }}>
      <Box sx={{ position: 'relative', aspectRatio: '1.5', bgcolor: t('ui-surface-2'), borderRadius: radius('lg'), overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {src && <img src={src} alt={label} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', filter }} />}
        {onRemove && (
          <Box className="remove" sx={{ position: 'absolute', top: 6, right: 6, opacity: 0, transition: 'opacity .2s', bgcolor: 'var(--c-tag-count-surface)', borderRadius: radius('md') }}>
            <IconButton icon="x" label="Remove style" onClick={onRemove} />
          </Box>
        )}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: space(8) }}>
        <Box sx={{ ...textStyle('12-m'), color: t('ui-type-1') }}>{label}</Box>
        {children}
      </Box>
    </Box>
  );
}
