import { ButtonBase, type ButtonBaseProps } from '@mui/material';
import { forwardRef, useState, type MouseEvent } from 'react';
import { c, radius, space, stroke, type ComponentToken, type IconSize } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';

/** v2 IconButton variants. */
export type IconButtonVariant = 'primary' | 'secondary' | 'outlined' | 'text' | 'negative';
/** v2 sizes xs 24 · sm 28 · md 32 · lg 36, plus `2xs` 20 (prototype extension for dense rows). */
export type IconButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg';

export interface IconButtonProps extends Omit<ButtonBaseProps, 'children' | 'color'> {
  /** Phosphor icon name (kebab-case). */
  icon: IconName;
  /** Accessible label; also the tooltip text unless `tooltip={false}`. */
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  /** Icon size override: s 12 · m 16 · l 20 · xl 24. Defaults to the size's v2 icon. */
  iconSize?: IconSize;
  /** Toggled-on / selected tool: filled icon, raised fill and an inset edge. */
  isActive?: boolean;
  tooltip?: boolean;
  shortcut?: string;
  /** Force the filled or regular glyph (default: filled when active or hovered). */
  filled?: boolean;
}

const sizes: Record<IconButtonSize, { box: number; pad: 2 | 4 | 6 | 8; radius: 'sm' | 'md'; icon: IconSize }> = {
  '2xs': { box: 20, pad: 2, radius: 'sm', icon: 'm' },
  xs: { box: 24, pad: 4, radius: 'sm', icon: 'm' },
  sm: { box: 28, pad: 6, radius: 'sm', icon: 'm' },
  md: { box: 32, pad: 8, radius: 'md', icon: 'm' },
  lg: { box: 36, pad: 8, radius: 'md', icon: 'l' },
};

const tok = (v: IconButtonVariant, role: 'surface' | 'type' | 'edge', state = '') =>
  c(`c-icon-button-${v}-${role}${state}` as ComponentToken);

/** Square icon-only button with built-in tooltip (Aftershoot DS v2 IconButton). */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, variant = 'text', size = 'xs', iconSize, isActive, tooltip = true, shortcut, filled, sx, onMouseEnter, onMouseLeave, ...rest },
  ref,
) {
  // Phosphor weights are separate glyphs, so the hover fill is driven by state rather than CSS.
  const [hovered, setHovered] = useState(false);
  const z = sizes[size];
  const active = !!isActive;
  const btn = (
    <ButtonBase
      ref={ref}
      component="span"
      role="button"
      aria-label={label}
      aria-pressed={isActive}
      sx={[
        {
          width: z.box,
          height: z.box,
          p: space(z.pad),
          flexShrink: 0,
          borderRadius: radius(z.radius),
          border: `${stroke(2)} solid ${tok(variant, 'edge')}`,
          backgroundColor: active ? c('c-icon-button-surface-selected') : tok(variant, 'surface'),
          color: active ? c('c-icon-button-type-selected') : tok(variant, 'type'),
          boxShadow: active ? `inset 0 0 0 ${stroke(0)} ${c('c-icon-button-edge-selected')}` : undefined,
          transition: 'background-color .2s ease, color .2s ease, border-color .2s ease',
          '&:hover:not(.Mui-disabled)': {
            backgroundColor: active ? c('c-icon-button-surface-selected') : tok(variant, 'surface', '-hover'),
            color: active ? c('c-icon-button-type-selected') : tok(variant, 'type', '-hover'),
            borderColor: tok(variant, 'edge', '-hover'),
          },
          '&:active:not(.Mui-disabled)': {
            backgroundColor: tok(variant, 'surface', '-active'),
            color: tok(variant, 'type', '-active'),
            borderColor: tok(variant, 'edge', '-active'),
          },
          '&.Mui-focusVisible': {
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
      onMouseEnter={(e: MouseEvent<HTMLButtonElement>) => { setHovered(true); onMouseEnter?.(e); }}
      onMouseLeave={(e: MouseEvent<HTMLButtonElement>) => { setHovered(false); onMouseLeave?.(e); }}
      {...rest}
    >
      <Icon name={icon} size={iconSize ?? z.icon} filled={filled ?? (active || (hovered && !rest.disabled))} />
    </ButtonBase>
  );
  if (!tooltip) return btn;
  return (
    <Tooltip title={label} shortcut={shortcut}>
      <span style={{ display: 'inline-flex' }}>{btn}</span>
    </Tooltip>
  );
});
