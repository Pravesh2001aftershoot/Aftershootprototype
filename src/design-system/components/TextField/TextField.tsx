import { Box, InputBase, type InputBaseProps } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

export interface TextFieldProps extends Omit<InputBaseProps, 'size'> {
  label?: ReactNode;
  appearance?: 'boxed' | 'underlined';
  /** Phosphor icon name shown inside the field on the left. */
  startIcon?: IconName;
  size?: 24 | 28 | 32 | 40;
  helper?: ReactNode;
}

/** Single-line text input. Boxed (forms) or underlined (inline names). */
export function TextField({ label, appearance = 'boxed', startIcon, size = 28, helper, fullWidth, sx, ...rest }: TextFieldProps) {
  const boxed = appearance === 'boxed';
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(6), width: fullWidth ? '100%' : undefined, minWidth: 0 }}>
      {label && <Box component="label" sx={{ ...textStyle('label-12m'), color: c('c-input-label') }}>{label}</Box>}
      <InputBase
        fullWidth={fullWidth}
        startAdornment={startIcon ? <Icon name={startIcon} size="m" color={c('c-input-type-placeholder')} style={{ marginRight: 6 }} /> : undefined}
        sx={[
          {
            height: size,
            px: boxed ? space(10) : 0,
            color: c('c-input-type'),
            ...textStyle(size >= 32 ? 'body-14r' : 'body-12r'),
            backgroundColor: boxed ? c('c-input-surface') : 'transparent',
            border: boxed ? `${stroke(2)} solid ${c('c-input-edge')}` : 'none',
            borderBottom: `${stroke(2)} solid ${boxed ? c('c-input-edge') : c('c-input-underline')}`,
            borderRadius: boxed ? radius('lg') : 0,
            transition: 'border-color .2s ease',
            '&:hover': { borderColor: c('c-input-edge-hover') },
            '&.Mui-focused': { borderColor: c('c-input-edge-focus') },
            '& input::placeholder': { color: c('c-input-type-placeholder'), opacity: 1 },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...rest}
      />
      {helper && <Box sx={{ ...textStyle('body-12r'), color: c('c-input-type-placeholder') }}>{helper}</Box>}
    </Box>
  );
}
