import { Box, InputBase, type InputBaseProps } from '@mui/material';
import { useId, type ReactNode } from 'react';
import { c, radius, space, stroke, textStyle, type TextStyleName } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

/** v2 InputField variants. */
export type FieldVariant = 'outlined' | 'underlined';
/** v2 sizes sm 28 · md 32 · lg 36, plus `xs` 24 (prototype extension for dense toolbars). */
export type FieldSize = 'xs' | 'sm' | 'md' | 'lg';
/** v2 validation status. */
export type FieldStatus = 'default' | 'error' | 'success';

export interface TextFieldProps extends Omit<InputBaseProps, 'size' | 'error'> {
  label?: ReactNode;
  variant?: FieldVariant;
  size?: FieldSize;
  status?: FieldStatus;
  /** Caption under the field; turns red / green with `status`. */
  helperText?: ReactNode;
  /** Phosphor icon shown inside the field before the value. */
  prefixIcon?: IconName;
}

export const fieldSizes: Record<FieldSize, { h: number; px: number; text: TextStyleName }> = {
  xs: { h: 24, px: 8, text: '12-m' },
  sm: { h: 28, px: 8, text: '12-m' },
  md: { h: 32, px: 10, text: '12-m' },
  lg: { h: 36, px: 10, text: '14-m' },
};

/** Single-line / multiline text input (Aftershoot DS v2 InputField). Outlined (forms) or underlined (inline names). */
export function TextField({
  label, variant = 'outlined', size = 'sm', status = 'default', helperText, prefixIcon, required, disabled, fullWidth, sx, id, ...rest
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const outlined = variant === 'outlined';
  const z = fieldSizes[size];
  const edge = status === 'error' ? c('c-input-edge-error') : status === 'success' ? c('c-input-edge-success') : outlined ? c('c-input-edge') : c('c-input-underline');
  const bg = !outlined ? 'transparent' : status === 'error' ? c('c-input-surface-error') : status === 'success' ? c('c-input-surface-success') : c('c-input-surface');
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(outlined ? 4 : 2), width: fullWidth ? '100%' : undefined, minWidth: 0 }}>
      {label && (
        <Box component="label" htmlFor={inputId} sx={{ ...textStyle(outlined ? '12-m' : '11-m'), color: disabled ? c('c-input-type-disable') : c('c-input-label'), display: 'flex', gap: space(2) }}>
          {label}
          {required && <Box component="span" sx={{ color: c('c-input-required') }}>*</Box>}
        </Box>
      )}
      <InputBase
        id={inputId}
        required={required}
        disabled={disabled}
        fullWidth={fullWidth}
        startAdornment={prefixIcon ? <Icon name={prefixIcon} size={outlined || size === 'lg' ? 'm' : 's'} color={c('c-input-icon')} style={{ marginRight: 4 }} /> : undefined}
        sx={[
          {
            minHeight: z.h,
            px: outlined ? space(z.px as 8 | 10) : 0,
            color: c('c-input-type'),
            ...textStyle(z.text),
            backgroundColor: bg,
            border: outlined ? `${stroke(0)} solid ${edge}` : 'none',
            borderBottom: `${outlined ? stroke(0) : stroke(2)} solid ${edge}`,
            borderRadius: outlined ? radius('md') : 0,
            transition: 'border-color 120ms ease, background-color 120ms ease',
            '&:hover:not(.Mui-disabled):not(.Mui-focused)': status === 'default' ? { borderColor: outlined ? c('c-input-edge-hover') : c('c-input-underline-hover') } : {},
            '&.Mui-focused': status === 'default' ? { borderColor: c('c-input-edge-focus') } : {},
            '&.Mui-disabled': { borderColor: c('c-input-edge-disable'), color: c('c-input-type-disable'), cursor: 'not-allowed' },
            '& input, & textarea': { p: 0 },
            '& input::placeholder, & textarea::placeholder': { color: c('c-input-type-placeholder'), opacity: 1 },
            '& .Mui-disabled': { WebkitTextFillColor: c('c-input-type-disable') },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...rest}
      />
      {helperText && (
        <Box
          sx={{
            ...textStyle(outlined ? '10-m' : '11-m'),
            color: disabled ? c('c-input-type-disable') : status === 'error' ? c('c-input-caption-error') : status === 'success' ? c('c-input-caption-success') : c('c-input-caption'),
          }}
        >
          {helperText}
        </Box>
      )}
    </Box>
  );
}
