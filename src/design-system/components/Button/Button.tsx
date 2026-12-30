import { ButtonBase, type ButtonBaseProps } from '@mui/material';
import { forwardRef, type ReactNode } from 'react';
import { c, radius, space, stroke, textStyle, type ComponentToken, type TextStyleName } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { Spinner } from '../Spinner/Spinner';

/** v2 Button variants. */
export type ButtonVariant = 'primary' | 'secondary' | 'outlined' | 'text' | 'negative' | 'hyperlink';
/** v2 Button sizes: xs 24 · sm 28 · md 32 · lg 36. */
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonBaseProps, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Phosphor icon shown before the label. */
  prefixIcon?: IconName;
  /** Phosphor icon shown after the label. */
  suffixIcon?: IconName;
  /** Pressed / toggled-on look (uses the `-active` tokens). */
  isActive?: boolean;
  fullWidth?: boolean;
  /** Prototype extension: spinner in place of the prefix icon, button disabled. */
  loading?: boolean;
  children?: ReactNode;
}

type SizeSpec = { height: number; minWidth: number; px: 2 | 8 | 12 | 16; radius: 'sm' | 'md'; icon: 's' | 'm'; text: TextStyleName; iconGap: 4 | 6 };
const sizes: Record<ButtonSize, SizeSpec> = {
  xs: { height: 24, minWidth: 44, px: 8, radius: 'sm', icon: 's', text: '10-m', iconGap: 4 },
  sm: { height: 28, minWidth: 60, px: 12, radius: 'sm', icon: 's', text: '12-m', iconGap: 6 },
  md: { height: 32, minWidth: 60, px: 12, radius: 'md', icon: 'm', text: '12-m', iconGap: 6 },
  lg: { height: 36, minWidth: 74, px: 16, radius: 'md', icon: 'm', text: '14-m', iconGap: 6 },
};

/** `c-button-{variant}-{role}{-state}` — the full 3 × 5 token matrix. */
const tok = (v: ButtonVariant, role: 'surface' | 'type' | 'edge', state = '') =>
  c(`c-button-${v}-${role}${state}` as ComponentToken);

/** Text button (Aftershoot DS v2). Variants primary · secondary · outlined · text · negative · hyperlink. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'sm', prefixIcon, suffixIcon, isActive, fullWidth, loading, disabled, children, sx, ...rest },
  ref,
) {
  const z = sizes[size];
  const link = variant === 'hyperlink';
  const pressed = isActive ? '-active' : '';
  return (
    <ButtonBase
      ref={ref}
      disabled={disabled || loading}
      aria-pressed={isActive || undefined}
      sx={[
        {
          height: link ? 'auto' : z.height,
          minWidth: link ? 0 : z.minWidth,
          px: link ? space(2) : space(z.px),
          gap: space(z.iconGap),
          borderRadius: radius(z.radius),
          border: `${stroke(2)} solid ${variant === 'text' && isActive ? c('c-button-text-edge-selected') : tok(variant, 'edge', pressed)}`,
          backgroundColor: tok(variant, 'surface', pressed),
          color: tok(variant, 'type', pressed),
          whiteSpace: 'nowrap',
          width: fullWidth ? '100%' : undefined,
          flexShrink: 0,
          transition: 'background-color .2s ease, color .2s ease, border-color .2s ease, transform .1s ease',
          textDecorationLine: link ? 'underline' : undefined,
          ...textStyle(z.text),
          '&:hover:not(.Mui-disabled)': {
            backgroundColor: tok(variant, 'surface', isActive ? '-active' : '-hover'),
            color: tok(variant, 'type', isActive ? '-active' : '-hover'),
            borderColor: variant === 'text' && isActive ? undefined : tok(variant, 'edge', isActive ? '-active' : '-hover'),
          },
          '&:active:not(.Mui-disabled)': {
            backgroundColor: tok(variant, 'surface', '-active'),
            color: tok(variant, 'type', '-active'),
            transform: 'scale(0.98)',
          },
          '&.Mui-focusVisible': {
            backgroundColor: tok(variant, 'surface', '-focus'),
            color: tok(variant, 'type', '-focus'),
            outline: `2px solid ${tok(variant, 'edge', '-focus')}`,
            outlineOffset: space(2),
          },
          '&.Mui-disabled': {
            backgroundColor: tok(variant, 'surface', '-disable'),
            color: tok(variant, 'type', '-disable'),
            borderColor: tok(variant, 'edge', '-disable'),
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {loading ? <Spinner size={12} /> : prefixIcon && <Icon name={prefixIcon} size={z.icon} filled={variant === 'primary'} />}
      {children}
      {suffixIcon && <Icon name={suffixIcon} size={z.icon} />}
    </ButtonBase>
  );
});
