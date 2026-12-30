import { Box } from '@mui/material';
import { useState } from 'react';
import { Button, Dialog, IconButton, p, radius, Select, space, stroke, Switch, t, TextField, textStyle } from '../../../design-system';
import { useAppStore } from '../../../app/store/useAppStore';

const NAMING = [
  { value: 'prefix', label: 'Prefix + Sequence' },
  { value: 'date', label: 'Date + Sequence' },
  { value: 'camera', label: 'Camera + Sequence' },
  { value: 'seq', label: 'Sequence only' },
];

/** First-run tether setup. Cosmetic: no value is used afterwards. */
export function TetherSetupModal() {
  const open = useAppStore((s) => s.tetherSetupOpen);
  const close = useAppStore((s) => s.closeTetherSetup);
  const [dest, setDest] = useState('');
  const [naming, setNaming] = useState('prefix');
  const [prefix, setPrefix] = useState('');
  const [sd, setSd] = useState(true);
  const pre = prefix || 'Smith';
  const example = naming === 'prefix' ? `${pre}-001` : naming === 'date' ? '20261003-001' : naming === 'camera' ? 'EOSR6-001' : '001';

  const pickFolder = async () => {
    const w = window as unknown as { showDirectoryPicker?: () => Promise<{ name: string }> };
    if (!w.showDirectoryPicker) return;
    try {
      const h = await w.showDirectoryPicker();
      setDest(`~/Pictures/${h.name}`);
    } catch {
      /* cancelled */
    }
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      escapeCloses={false}
      title="Set up tethered shooting"
      width={448}
      footer={<Button variant="primary" size={32} fullWidth onClick={close}>Start Shooting</Button>}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(16) }}>
        <Box>
          <Box sx={{ ...textStyle('label-12m'), color: t('ui-type-2'), mb: space(6) }}>Camera</Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), height: 32, px: space(10), borderRadius: radius('lg'), bgcolor: t('ui-surface-2'), border: `${stroke(2)} solid ${t('ui-edge-6')}`, ...textStyle('body-12r'), color: t('ui-type-1') }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: p('ui-color-green-500') }} />
            Canon EOS R6 Mark II
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: space(8) }}>
          <TextField label="Destination Folder" fullWidth placeholder="~/Pictures/Client Preview" value={dest} onChange={(e) => setDest(e.target.value)} />
          <IconButton icon="folder_open" label="Choose folder" size={28} onClick={pickFolder} />
        </Box>
        <Select label="File Naming" fullWidth value={naming} onChange={setNaming} options={NAMING} />
        {naming === 'prefix' && (
          <TextField label="Prefix" fullWidth placeholder="Smith" value={prefix} onChange={(e) => setPrefix(e.target.value.replace(/[/\\:*?"<>|]/g, ''))} />
        )}
        <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3') }}>Ex: {example}.CR3</Box>
        <Switch checked={sd} onChange={setSd} label="Save to SD Card" labelPlacement="start" />
      </Box>
    </Dialog>
  );
}
