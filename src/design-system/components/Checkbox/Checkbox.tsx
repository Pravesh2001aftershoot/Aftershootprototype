import { Box, ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Icon } from '../Icon/Icon';

/** v2 Checkbox sizes: sm 12 · md 16 · lg 20. */
export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps {
  checked: boolean;
  /** Shows a dash (partially selected group). */
  indeterminate?: boolean;
  onChange?: (checked: boolean, e: React.MouseEvent) => void;
  label?: ReactNode;
  size?: CheckboxSize;
  disabled?: boolean;
  /** Accessible label when there is no visible label. */
  ariaLabel?: string;
}

const sizes: Record<CheckboxSize, { box: number; icon: number; radius: 'xs' | 'sm' }> = {
  sm: { box: 12, icon: 10, radius: 'xs' },
  md: { box: 16, icon: 12, radius: 'sm' },
  lg: { box: 20, icon: 14, radius: 'sm' },
};

/** Checkbox with checked / indeterminate states and optional label (Aftershoot DS v2 Checkbox). */
export function Checkbox({ checked, indeterminate, onChange, label, size = 'md', disabled, ariaLabel }: CheckboxProps) {
  const on = checked || indeterminate;
  const z = sizes[size];
  return (
    <ButtonBase
      component="span"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(!checked, e);
      }}
      sx={{
        gap: space(8),
        justifyContent: 'flex-start',
        color: c('c-checkbox-label'),
        ...textStyle('12-r'),
        '& .ds-checkbox-box': {
          width: z.box,
          height: z.box,
          flexShrink: 0,
          borderRadius: radius(z.radius),
          border: `${stroke(2)} solid ${on ? 'transparent' : c('c-checkbox-edge')}`,
          backgroundColor: on ? c('c-checkbox-surface-selected') : c('c-checkbox-surface'),
          color: c('c-checkbox-icon-selected'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background-color .15s ease, border-color .15s ease',
        },
        '&:hover:not(.Mui-disabled) .ds-checkbox-box': on
          ? { backgroundColor: c('c-checkbox-surface-selected-hover') }
          : { borderColor: c('c-checkbox-edge-hover') },
        '&.Mui-focusVisible .ds-checkbox-box': { borderColor: c('c-checkbox-edge-focus') },
        '&.Mui-disabled': { color: c('c-checkbox-label-disable') },
        '&.Mui-disabled .ds-checkbox-box': on
          ? { backgroundColor: c('c-checkbox-surface-selected-disable'), color: c('c-checkbox-icon-selected-disable') }
          : { borderColor: c('c-checkbox-edge'), backgroundColor: c('c-checkbox-surface') },
      }}
    >
      <Box className="ds-checkbox-box">
        {on && <Icon name={indeterminate ? 'minus' : 'check'} size="s" bold style={{ width: z.icon, height: z.icon }} />}
      </Box>
      {label && <span>{label}</span>}
    </ButtonBase>
  );
}
