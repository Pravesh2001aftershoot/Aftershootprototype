/** "Fit" + zoom-percentage menu used by the Loupe and Survey bottom bars. */
import { ButtonBase } from '@mui/material';
import { useRef, useState } from 'react';
import { Icon, Menu, MenuDivider, MenuItem, space, t, textStyle } from '../../../design-system';

export const ZOOM_PRESETS = [6, 12, 25, 33, 50, 66, 100, 200, 300, 400, 800, 1600];

export interface ZoomControlProps {
  /** Current zoom in %, or null when at Fit. */
  percent: number | null;
  onFit: () => void;
  onFill?: () => void;
  onPreset: (percent: number) => void;
  persist: boolean;
  onPersist: (v: boolean) => void;
  /** Compact: hide the % button (xs). */
  compact?: boolean;
  fitPercent?: number;
}

export function ZoomControl({ percent, onFit, onFill, onPreset, persist, onPersist, compact, fitPercent }: ZoomControlProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const shown = Math.round(percent ?? fitPercent ?? 100);
  const btn = { ...textStyle('label-12m'), height: 24, px: space(6), borderRadius: 'var(--ui-rounded-md)', '&:hover': { color: t('ui-type-0') } };
  return (
    <>
      <ButtonBase onClick={onFit} sx={{ ...btn, color: percent === null ? t('ui-type-0') : t('ui-type-3') }}>Fit</ButtonBase>
      {!compact && (
        <ButtonBase ref={ref} onClick={() => setOpen(true)} aria-label="Zoom level" sx={{ ...btn, color: t('ui-type-2'), gap: '2px' }}>
          {shown}%
          <Icon name="keyboard_arrow_down" size="sm" />
        </ButtonBase>
      )}
      <Menu open={open} anchorEl={ref.current} onClose={() => setOpen(false)} width={160} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        {ZOOM_PRESETS.map((z) => (
          <MenuItem key={z} label={`${z}%`} checkable checked={percent !== null && Math.round(percent) === z} onClick={() => { onPreset(z); setOpen(false); }} />
        ))}
        <MenuDivider />
        <MenuItem label="Fit" checkable checked={percent === null} onClick={() => { onFit(); setOpen(false); }} />
        {onFill && <MenuItem label="Fill" checkable onClick={() => { onFill(); setOpen(false); }} />}
        <MenuDivider />
        <MenuItem label="Persist zoom" checkable checked={persist} onClick={() => onPersist(!persist)} />
      </Menu>
    </>
  );
}
