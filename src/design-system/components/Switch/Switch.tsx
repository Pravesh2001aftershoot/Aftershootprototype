import { Box, ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { c, space, textStyle } from '../../tokens';

/** v2 Switch sizes (track width × thumb): sm 32×12 · md 40×16 · lg 48×20. */
export type SwitchSize = 'sm' | 'md' | 'lg';

export interface SwitchProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
  /** Put the label before the switch and stretch the row. */
  labelPlacement?: 'start' | 'end';
  size?: SwitchSize;
  disabled?: boolean;
  ariaLabel?: string;
}

const sizes: Record<SwitchSize, { w: number; thumb: number }> = {
  sm: { w: 32, thumb: 12 },
  md: { w: 40, thumb: 16 },
  lg: { w: 48, thumb: 20 },
};
const PAD = 2;
const EDGE = 1;

/** Toggle switch (Aftershoot DS v2 Switch). */
export function Switch({ checked, onChange, label, labelPlacement = 'end', size = 'sm', disabled, ariaLabel }: SwitchProps) {
  const z = sizes[size];
  const h = z.thumb + PAD * 2 + EDGE * 2;
  const travel = z.w - PAD * 2 - z.thumb - EDGE * 2;
  const track = (
    <Box
      className="ds-switch-track"
      sx={{
        width: z.w, height: h, borderRadius: 'var(--ui-rounded-full)', flexShrink: 0, position: 'relative',
        border: `${EDGE}px solid transparent`,
        backgroundColor: checked ? c('c-switch-track-selected') : c('c-switch-track'),
        transition: 'background-color 120ms ease, border-color 120ms ease',
      }}
    >
      <Box
        className="ds-switch-thumb"
        sx={{
          position: 'absolute', top: PAD, left: PAD, width: z.thumb, height: z.thumb, borderRadius: '50%',
          transform: `translateX(${checked ? travel : 0}px)`,
          backgroundColor: checked ? c('c-switch-thumb-selected') : c('c-switch-thumb'),
          transition: 'transform 120ms ease, background-color 120ms ease',
        }}
      />
    </Box>
  );
  return (
    <ButtonBase
      component="span"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(!checked);
      }}
      sx={{
        gap: space(8),
        justifyContent: labelPlacement === 'start' ? 'space-between' : 'flex-start',
        width: labelPlacement === 'start' && label ? '100%' : undefined,
        color: c('c-switch-label'),
        ...textStyle('12-r'),
        '&:hover:not(.Mui-disabled) .ds-switch-thumb': checked ? {} : { backgroundColor: c('c-switch-thumb-hover') },
        '&:hover:not(.Mui-disabled) .ds-switch-track': checked ? { backgroundColor: c('c-switch-track-selected-hover') } : {},
        '&.Mui-focusVisible .ds-switch-track': { borderColor: c('c-switch-edge-focus') },
        '&.Mui-disabled': { cursor: 'not-allowed' },
        '&.Mui-disabled .ds-switch-track': { backgroundColor: checked ? c('c-switch-track-selected-disable') : c('c-switch-track-disable') },
        '&.Mui-disabled .ds-switch-thumb': { backgroundColor: c('c-switch-thumb-disable') },
      }}
    >
      {labelPlacement === 'start' && label && <span>{label}</span>}
      {track}
      {labelPlacement === 'end' && label && <span>{label}</span>}
    </ButtonBase>
  );
}
