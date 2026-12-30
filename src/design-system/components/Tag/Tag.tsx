import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, textStyle, type ComponentToken } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

/** v2 Tag variants, plus `brand` (prototype extension: orange → pink gradient). */
export type TagVariant = 'neutral' | 'success' | 'warning' | 'info' | 'error' | 'brand';
/** v2: filled (translucent pill) · outline (no fill) · color (solid status fill). */
export type TagBackgroundStyle = 'filled' | 'outline' | 'color';
/** v2: soft = tinted fill + tinted edge (filled only). */
export type TagBackgroundOpacity = 'default' | 'soft';
/** v2 sizes s 20 · m 24, plus `xs` 16 (prototype extension for dense headers). */
export type TagSize = 'xs' | 's' | 'm';

export interface TagProps {
  /** Label (alias of `children`, as in v2). */
  label?: ReactNode;
  children?: ReactNode;
  variant?: TagVariant;
  backgroundStyle?: TagBackgroundStyle;
  backgroundOpacity?: TagBackgroundOpacity;
  size?: TagSize;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  title?: string;
}

const sizes: Record<TagSize, { h: number; px: 2 | 4 | 6; text: '10-m' | '11-m' | '12-m'; radius: 'xs' | 'sm' }> = {
  xs: { h: 16, px: 4, text: '10-m', radius: 'xs' },
  s: { h: 20, px: 4, text: '11-m', radius: 'sm' },
  m: { h: 24, px: 6, text: '12-m', radius: 'sm' },
};

const tk = (name: string) => c(name as ComponentToken);

function colours(variant: TagVariant, bg: TagBackgroundStyle, opacity: TagBackgroundOpacity) {
  if (variant === 'brand') {
    return { bg: `linear-gradient(90deg, ${c('c-tag-brand-start')}, ${c('c-tag-brand-end')})`, fg: c('c-tag-brand-type'), edge: 'transparent' };
  }
  if (bg === 'color') {
    return {
      bg: tk(`c-tag-${variant}-color-surface`),
      fg: variant === 'neutral' ? c('c-tag-neutral-color-type') : variant === 'warning' ? c('c-tag-warning-color-type') : c('c-tag-color-type'),
      edge: 'transparent',
    };
  }
  const fg = tk(`c-tag-${variant}-type`);
  if (bg === 'outline') return { bg: 'transparent', fg, edge: 'transparent' };
  if (opacity === 'soft') return { bg: tk(`c-tag-${variant}-soft-surface`), fg, edge: tk(`c-tag-${variant}-soft-edge`) };
  return { bg: c('c-tag-filled-surface'), fg, edge: 'transparent' };
}

/** Small label pill for status, counts ("144"), "New", "Beta", "Recommended" (Aftershoot DS v2 Tag). */
export function Tag({
  label, children, variant = 'neutral', backgroundStyle = 'filled', backgroundOpacity = 'default', size = 's', prefixIcon, suffixIcon, title,
}: TagProps) {
  const z = sizes[size];
  const col = colours(variant, backgroundStyle, backgroundOpacity);
  const iconSize = size === 'xs' ? 10 : 12;
  return (
    <Box
      component="span"
      title={title}
      sx={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: space(4),
        height: z.h, minWidth: z.h, px: space(z.px),
        borderRadius: radius(z.radius), border: `${stroke(0)} solid ${col.edge}`,
        background: col.bg, color: col.fg,
        backdropFilter: backgroundStyle === 'filled' && backgroundOpacity === 'default' ? 'blur(2px)' : undefined,
        ...textStyle(z.text), whiteSpace: 'nowrap', flexShrink: 0,
      }}
    >
      {prefixIcon && <Icon name={prefixIcon} size="s" filled style={{ width: iconSize, height: iconSize }} />}
      {label ?? children}
      {suffixIcon && <Icon name={suffixIcon} size="s" style={{ width: iconSize, height: iconSize }} />}
    </Box>
  );
}
