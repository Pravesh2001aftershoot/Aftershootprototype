import { Box, ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { c, space, textStyle } from '../../tokens';

export interface SwitchProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
  /** Put the label before the switch and stretch the row. */
  labelPlacement?: 'start' | 'end';
  disabled?: boolean;
  ariaLabel?: string;
}

/** Compact 28×16 toggle switch. */
export function Switch({ checked, onChange, label, labelPlacement = 'end', disabled, ariaLabel }: SwitchProps) {
  const track = (
    <Box
      sx={{
        width: 28, height: 16, borderRadius: 'var(--ui-rounded-full)', flexShrink: 0, position: 'relative',
        backgroundColor: checked ? c('c-switch-track-selected') : c('c-switch-track'),
        transition: 'background-color .2s ease',
      }}
    >
      <Box
        sx={{
          position: 'absolute', top: 2, left: checked ? 14 : 2, width: 12, height: 12, borderRadius: '50%',
          backgroundColor: c('c-switch-thumb'), transition: 'left .2s ease',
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
        color: c('c-menu-item-type'),
        ...textStyle('body-12r'),
        '&.Mui-disabled': { opacity: 0.5 },
      }}
    >
      {labelPlacement === 'start' && label && <span>{label}</span>}
      {track}
      {labelPlacement === 'end' && label && <span>{label}</span>}
    </ButtonBase>
  );
}
