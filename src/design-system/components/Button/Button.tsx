import { ButtonBase, type ButtonBaseProps } from '@mui/material';
import { forwardRef, type ReactNode } from 'react';
import { c, space, textStyle } from '../../tokens';
import { Icon } from '../Icon/Icon';
import { Spinner } from '../Spinner/Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'negative';
export type ButtonSize = 24 | 28 | 32 | 40;

export interface ButtonProps extends Omit<ButtonBaseProps, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Material Symbols name shown before the label. */
  startIcon?: string;
  /** Material Symbols name shown after the label. */
  endIcon?: string;
  fullWidth?: boolean;
  loading?: boolean;
  children?: ReactNode;
}

const surfaces: Record<ButtonVariant, { bg: string; hover: string; active: string; type: string; typeHover?: string; disabled: string }> = {
  primary: {
    bg: c('c-button-primary-surface'),
    hover: c('c-button-primary-surface-hover'),
    active: c('c-button-primary-surface-active'),
    type: c('c-button-primary-type'),
    disabled: c('c-button-primary-surface-disable'),
  },
  secondary: {
    bg: c('c-button-secondary-surface'),
    hover: c('c-button-secondary-surface-hover'),
    active: c('c-button-secondary-surface-active'),
    type: c('c-button-secondary-type'),
    disabled: c('c-button-secondary-surface-disable'),
  },
  ghost: {
    bg: c('c-button-ghost-surface'),
    hover: c('c-button-ghost-surface-hover'),
    active: c('c-button-ghost-surface-active'),
    type: c('c-button-ghost-type'),
    typeHover: c('c-button-ghost-type-hover'),
    disabled: 'transparent',
  },
  negative: {
    bg: c('c-button-negative-surface'),
    hover: c('c-button-negative-surface-hover'),
    active: c('c-button-negative-surface'),
    type: c('c-button-negative-type'),
    disabled: c('c-button-secondary-surface-disable'),
  },
};

const pad: Record<ButtonSize, string> = { 24: space(8), 28: space(10), 32: space(12), 40: space(16) };

/** Text button. Variants: primary · secondary · ghost · negative. Heights 24/28/32/40. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 28, startIcon, endIcon, fullWidth, loading, disabled, children, sx, ...rest },
  ref,
) {
  const s = surfaces[variant];
  const iconSz = size >= 32 ? 'md' : 'md';
  return (
    <ButtonBase
      ref={ref}
      disabled={disabled || loading}
      sx={[
        {
          height: size,
          px: pad[size],
          gap: space(6),
          borderRadius: c('c-button-radius'),
          backgroundColor: s.bg,
          color: s.type,
          whiteSpace: 'nowrap',
          width: fullWidth ? '100%' : undefined,
          flexShrink: 0,
          transition: 'background-color .25s ease, color .25s ease',
          ...textStyle(size >= 32 ? 'label-13m' : 'label-12m'),
          '&:hover': { backgroundColor: s.hover, color: s.typeHover ?? s.type },
          '&:active': { backgroundColor: s.active },
          '&.Mui-disabled': { backgroundColor: s.disabled, color: c('c-button-type-disable'), opacity: variant === 'ghost' ? 0.5 : 1 },
          '&.Mui-focusVisible': { outline: `var(--ui-stroke-4) solid ${c('c-button-edge-focus')}` },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {loading ? <Spinner size={12} /> : startIcon && <Icon name={startIcon} size={iconSz} filled={variant === 'primary'} />}
      {children}
      {endIcon && <Icon name={endIcon} size={iconSz} />}
    </ButtonBase>
  );
});
