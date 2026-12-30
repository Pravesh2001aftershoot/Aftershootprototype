/**
 * Masking: "CREATE MASKS" tool grid → masks list → per-mask Light & Presence sliders.
 * A mask is stored as edits `mask:<n>` = tool name; its sliders as `mask:<n>:<slider>`.
 */
import { Box, ButtonBase } from '@mui/material';
import { useMemo, useState } from 'react';
import { c, Icon, IconButton, PanelSection, radius, space, t, textStyle } from '../../../../design-system';
import { useWorkspaceStore } from '../../../../app/store/useWorkspaceStore';
import { EditSlider } from '../EditSlider';

const TOOLS = [
  ['Subject', 'user'], ['Sky', 'cloud'], ['Background', 'mountains'], ['People', 'users-three'],
  ['Object', 'shapes'], ['Brush', 'paint-brush'], ['Linear', 'gradient'], ['Radial', 'radio-button'],
] as const;
const SLIDERS = [['exposure', 'Exposure'], ['contrast', 'Contrast'], ['highlights', 'Highlights'], ['shadows', 'Shadows'], ['temp', 'Temperature'], ['saturation', 'Saturation'], ['clarity', 'Clarity']] as const;

export function MaskingPanel() {
  const id = useWorkspaceStore((s) => s.currentId);
  const edits = useWorkspaceStore((s) => s.edits[s.currentId]);
  const setEdit = useWorkspaceStore((s) => s.setEdit);
  const resetKeys = useWorkspaceStore((s) => s.resetKeys);
  const masks = useMemo(
    () => Object.entries(edits ?? {}).filter(([k]) => /^mask:\d+$/.test(k)).map(([k, v]) => ({ key: k, n: Number(k.split(':')[1]), tool: String(v) })),
    [edits],
  );
  const [active, setActive] = useState<string | null>(null);
  const current = masks.find((m) => m.key === active) ?? masks[masks.length - 1];

  const add = (tool: string) => {
    const n = (masks.reduce((a, m) => Math.max(a, m.n), 0) || 0) + 1;
    setEdit([id], `mask:${n}`, tool, `Mask : ${tool}`);
    setActive(`mask:${n}`);
  };

  const grid = (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: space(6) }}>
      {TOOLS.map(([label, icon]) => (
        <ButtonBase
          key={label}
          onClick={() => add(label)}
          sx={{ flexDirection: 'column', gap: space(4), py: space(10), borderRadius: radius('lg'), bgcolor: t('ui-surface-2'), color: t('ui-type-2'), ...textStyle('label-11m'), '&:hover': { color: t('ui-type-0'), bgcolor: t('ui-surface-3') } }}
        >
          <Icon name={icon} size="l" />
          {label}
        </ButtonBase>
      ))}
    </Box>
  );

  return (
    <Box>
      <PanelSection title={masks.length ? 'Masks' : 'Create Masks'} adornment={masks.length ? <Box component="span" sx={{ color: t('ui-type-3') }}>({masks.length})</Box> : undefined}>
        {masks.length > 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px', mb: space(8) }}>
            {masks.map((m) => {
              const sel = current?.key === m.key;
              return (
                <Box
                  key={m.key}
                  onClick={() => setActive(m.key)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: space(8), height: 32, px: space(8), borderRadius: radius('md'), cursor: 'pointer',
                    bgcolor: sel ? c('c-tile-surface-selected') : 'transparent', color: sel ? t('ui-type-0') : t('ui-type-2'), ...textStyle('body-12r'),
                    '&:hover': { bgcolor: c('c-tile-surface-hover') },
                  }}
                >
                  <Icon name={TOOLS.find(([l]) => l === m.tool)?.[1] ?? 'stack-simple'} size="m" />
                  <Box sx={{ flex: 1 }}>Mask {m.n} · {m.tool}</Box>
                  <IconButton
                    icon="trash"
                    label="Delete mask"
                    size={20}
                    iconSize="s"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetKeys([id], Object.keys(edits ?? {}).filter((k) => k === m.key || k.startsWith(`${m.key}:`)), `Delete Mask ${m.n}`);
                    }}
                  />
                </Box>
              );
            })}
          </Box>
        )}
        {grid}
      </PanelSection>
      {current && (
        <PanelSection title={`Mask ${current.n} · Adjustments`} last>
          {SLIDERS.map(([k, l]) =>
            k === 'temp' ? (
              <EditSlider key={`${current.key}-${k}`} editKey={`${current.key}:${k}`} label={l} min={2000} max={10000} step={50} defaultValue={5000} format={(v) => `${v}`} />
            ) : (
              <EditSlider key={`${current.key}-${k}`} editKey={`${current.key}:${k}`} label={l} step={2} />
            ),
          )}
        </PanelSection>
      )}
    </Box>
  );
}
