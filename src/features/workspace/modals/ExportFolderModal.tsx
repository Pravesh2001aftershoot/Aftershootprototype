import { Box } from '@mui/material';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Button, Checkbox, Dialog, Icon, Select, Slider, Switch, t, TextField, textStyle, Tooltip, space, SegmentedTabs,
} from '../../../design-system';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { plural } from '../../../app/lib/hash';
import { exportToast } from '../chrome/ExportMenu';

function Row({ label, children, info }: { label: string; children: ReactNode; info?: string }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '156px 1fr' }, gap: { xs: space(6), sm: space(12) }, alignItems: 'start', py: space(8) }}>
      <Box sx={{ ...textStyle('label-12m'), color: t('ui-type-2'), pt: { sm: '6px' }, display: 'flex', alignItems: 'center', gap: space(4) }}>
        {label}
        {info && (
          <Tooltip title={info}>
            <span style={{ display: 'inline-flex' }}><Icon name="info" size="sm" /></span>
          </Tooltip>
        )}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(8), minWidth: 0 }}>{children}</Box>
    </Box>
  );
}

const NAMING = [
  { value: 'original', label: 'Original Filename' },
  { value: 'custom', label: 'Custom Name' },
  { value: 'seq-custom', label: 'Sequence - Custom Name' },
  { value: 'custom-seq', label: 'Custom Name - Sequence' },
  { value: 'date-original', label: 'Date - Original Filename' },
];

const defaults = {
  location: 'same', subfolder: false, subfolderName: 'Untitled', divide: false, divideBy: 'ai',
  naming: 'original', name: 'Untitled', start: '01', type: 'jpeg', qualityMode: 'percent' as 'percent' | 'size', quality: 100, limit: '100',
  colorSpace: 'srgb', sizing: 'full', w: '1000', h: '1000', edge: '2048', unit: 'px', resolution: '72', resUnit: 'ppi', watermark: 'none', train: true,
};

/** Export to Folder modal. Settings reset each time it opens and are discarded on export. */
export function ExportFolderModal() {
  const count = useWorkspaceStore((s) => s.modals.exportFolder);
  const close = useWorkspaceStore((s) => s.closeModal);
  const [f, setF] = useState(defaults);
  useEffect(() => {
    if (count) setF(defaults);
  }, [count]);
  const set = <K extends keyof typeof defaults>(k: K, v: (typeof defaults)[K]) => setF((x) => ({ ...x, [k]: v }));
  const ext = { jpeg: 'jpg', tiff: 'tif', png: 'png', dng: 'dng', psd: 'psd' }[f.type] ?? 'jpg';
  const example =
    f.naming === 'original' ? null
      : f.naming === 'custom' ? `${f.name}.${ext}`
      : f.naming === 'seq-custom' ? `${f.start}-${f.name}.${ext}`
      : f.naming === 'custom-seq' ? `${f.name}-${f.start}.${ext}`
      : `2026-12-16-DSC03000.${ext}`;
  const title = `Export ${plural(count ?? 1, 'Photo')}`;
  const onClose = () => close('exportFolder');

  return (
    <Dialog
      open={!!count}
      onClose={onClose}
      title={title}
      width={560}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              exportToast(count ?? 1, 'Folder');
            }}
          >
            {title}
          </Button>
        </>
      }
    >
      <Row label="Export Location">
        <Select fullWidth value={f.location} onChange={(v) => set('location', v)} options={[
          { value: 'same', label: 'Same Folder as Original' }, { value: 'desktop', label: 'Desktop' }, { value: 'pictures', label: 'Pictures' }, { value: 'choose', label: 'Choose Folder…' },
        ]} />
      </Row>
      <Row label="File Organization">
        <Switch checked={f.subfolder} onChange={(v) => set('subfolder', v)} label="Put in Subfolder" />
        {f.subfolder && <TextField fullWidth value={f.subfolderName} onChange={(e) => set('subfolderName', e.target.value)} />}
      </Row>
      <Row label="Divide by Rating" info="Puts photos in folders by their cull group, star rating or color label.">
        <Switch checked={f.divide} onChange={(v) => set('divide', v)} label={f.divide ? 'On' : 'Off'} />
        {f.divide && (
          <Select fullWidth value={f.divideBy} onChange={(v) => set('divideBy', v)} options={[
            { value: 'ai', label: 'AI Cull Groups' }, { value: 'star', label: 'Star Rating' }, { value: 'color', label: 'Color Label' },
          ]} />
        )}
      </Row>
      <Row label="File Naming">
        <Select fullWidth value={f.naming} onChange={(v) => set('naming', v)} options={NAMING} />
        {f.naming !== 'original' && f.naming !== 'date-original' && (
          <Box sx={{ display: 'flex', gap: space(8) }}>
            <TextField fullWidth value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Name" />
            {f.naming !== 'custom' && <TextField sx={{ width: 72 }} value={f.start} onChange={(e) => set('start', e.target.value.replace(/\D/g, ''))} />}
          </Box>
        )}
        {example && <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3') }}>Example: {example}</Box>}
      </Row>
      <Row label="Image Type">
        <Select fullWidth value={f.type} onChange={(v) => set('type', v)} options={[
          { value: 'jpeg', label: 'JPEG' }, { value: 'tiff', label: 'TIFF' }, { value: 'png', label: 'PNG' }, { value: 'dng', label: 'DNG' }, { value: 'psd', label: 'PSD' },
        ]} />
      </Row>
      {f.type === 'jpeg' && (
        <Row label="Quality">
          <SegmentedTabs value={f.qualityMode} onChange={(v) => set('qualityMode', v)} options={[{ value: 'percent', label: 'Percentage' }, { value: 'size', label: 'Limit File Size' }]} />
          {f.qualityMode === 'percent' ? (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: space(12) }}>
                <Box sx={{ flex: 1 }}><Slider value={f.quality} onChange={(v) => set('quality', v)} accent /></Box>
                <Box sx={{ ...textStyle('body-12r'), width: 36, textAlign: 'right' }}>{f.quality}%</Box>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', ...textStyle('subheading-11sb'), color: t('ui-type-3'), pr: '48px' }}>
                <span>Low</span><span>Best</span>
              </Box>
            </Box>
          ) : (
            <TextField value={f.limit} onChange={(e) => set('limit', e.target.value.replace(/\D/g, ''))} endAdornment={<Box sx={{ color: t('ui-type-3'), ml: space(4) }}>MB</Box>} sx={{ width: 140 }} />
          )}
        </Row>
      )}
      <Row label="Color Space">
        <Select fullWidth value={f.colorSpace} onChange={(v) => set('colorSpace', v)} options={[
          { value: 'srgb', label: 'sRGB IEC61966-2.1' }, { value: 'adobe', label: 'Adobe RGB (1998)' }, { value: 'p3', label: 'Display P3' }, { value: 'prophoto', label: 'ProPhoto RGB' },
        ]} />
      </Row>
      <Row label="Image Sizing">
        <Select fullWidth value={f.sizing} onChange={(v) => set('sizing', v)} options={[
          { value: 'full', label: 'Full Size' }, { value: 'wh', label: 'Width & Height' }, { value: 'long', label: 'Long Edge' }, { value: 'short', label: 'Short Edge' },
        ]} />
        {f.sizing !== 'full' && (
          <Box sx={{ display: 'flex', gap: space(8), alignItems: 'center', flexWrap: 'wrap' }}>
            {f.sizing === 'wh' ? (
              <>
                <TextField sx={{ width: 80 }} value={f.w} onChange={(e) => set('w', e.target.value.replace(/\D/g, ''))} />
                <Box sx={{ color: t('ui-type-3') }}>×</Box>
                <TextField sx={{ width: 80 }} value={f.h} onChange={(e) => set('h', e.target.value.replace(/\D/g, ''))} />
              </>
            ) : (
              <TextField sx={{ width: 96 }} value={f.edge} onChange={(e) => set('edge', e.target.value.replace(/\D/g, ''))} />
            )}
            <Select value={f.unit} onChange={(v) => set('unit', v)} options={[{ value: 'px', label: 'Pixels' }, { value: 'in', label: 'Inches' }, { value: 'cm', label: 'cm' }]} />
          </Box>
        )}
      </Row>
      <Row label="Resolution">
        <Box sx={{ display: 'flex', gap: space(8) }}>
          <TextField sx={{ width: 80 }} value={f.resolution} onChange={(e) => set('resolution', e.target.value.replace(/\D/g, ''))} />
          <Select value={f.resUnit} onChange={(v) => set('resUnit', v)} options={[{ value: 'ppi', label: 'Pixels per inch' }, { value: 'ppcm', label: 'Pixels per cm' }]} />
        </Box>
      </Row>
      <Row label="Watermarking">
        <Select fullWidth value={f.watermark} onChange={(v) => set('watermark', v)} options={[
          { value: 'none', label: 'No Watermark' }, { value: 'logo', label: 'Logo – Bottom Right' }, { value: 'text', label: 'Text – Copyright' }, { value: 'edit', label: 'Edit Watermarks…' },
        ]} />
      </Row>
      <Row label="Train Profile">
        <Checkbox checked={f.train} onChange={(v) => set('train', v)} label="Improve my profile" />
      </Row>
    </Dialog>
  );
}
