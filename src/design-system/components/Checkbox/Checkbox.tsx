import { Box, ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Icon } from '../Icon/Icon';

export interface CheckboxProps {
  checked: boolean;
  /** Shows a dash (partially selected group). */
  indeterminate?: boolean;
  onChange?: (checked: boolean, e: React.MouseEvent) => void;
  label?: ReactNode;
  /** 16 default, 12 compact (folder trees). */
  size?: 12 | 16;
  disabled?: boolean;
  /** Accessible label when there is no visible label. */
  ariaLabel?: string;
}

/** Checkbox with checked / indeterminate states and optional label. */
export function Checkbox({ checked, indeterminate, onChange, label, size = 16, disabled, ariaLabel }: CheckboxProps) {
  const on = checked || indeterminate;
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
      sx={{ gap: space(8), justifyContent: 'flex-start', color: c('c-menu-item-type'), ...textStyle('body-12r'), '&.Mui-disabled': { opacity: 0.5 } }}
    >
      <Box
        sx={{
          width: size,
          height: size,
          flexShrink: 0,
          borderRadius: radius(size === 12 ? 'xs' : 'sm'),
          border: `${stroke(on ? 2 : 3)} solid ${on ? c('c-checkbox-surface-selected') : c('c-checkbox-edge')}`,
          backgroundColor: on ? c('c-checkbox-surface-selected') : 'transparent',
          color: c('c-checkbox-icon-selected'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background-color .15s ease',
        }}
      >
        {on && <Icon name={indeterminate ? 'minus' : 'check'} size="s" bold style={{ width: size - 2, height: size - 2 }} />}
      </Box>
      {label && <span>{label}</span>}
    </ButtonBase>
  );
}
