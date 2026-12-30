import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

/** v2 Key sizes: default 16 · xs 24 · sm 28 · md 32 · lg 36. */
export type KbdSize = 'default' | 'xs' | 'sm' | 'md' | 'lg';
/** v2 Key colours: default (on dark UI) · inverted (on inverse surfaces such as tooltips). */
export type KbdColor = 'default' | 'inverted';

export interface KbdProps {
  children?: ReactNode;
  /** Key glyph as an icon instead of text (e.g. `arrow-up`, `command`). */
  icon?: IconName;
  size?: KbdSize;
  color?: KbdColor;
  /** Grow with the label (e.g. "Space", "⌘Z") instead of staying square. Default true. */
  isHug?: boolean;
}

const sizes: Record<KbdSize, { box: number; px: 2 | 4 | 8 | 12; radius: 'xs' | 'sm' | 'md'; font: number; weight: number; icon: number }> = {
  default: { box: 16, px: 2, radius: 'xs', font: 11, weight: 400, icon: 12 },
  xs: { box: 24, px: 4, radius: 'sm', font: 12, weight: 400, icon: 12 },
  sm: { box: 28, px: 4, radius: 'sm', font: 12, weight: 400, icon: 12 },
  md: { box: 32, px: 8, radius: 'sm', font: 14, weight: 500, icon: 16 },
  lg: { box: 36, px: 12, radius: 'md', font: 14, weight: 500, icon: 16 },
};

/** Keyboard-key badge used in tooltips, menus and the shortcuts list (Aftershoot DS v2 Key). */
export function Kbd({ children, icon, size = 'default', color = 'default', isHug = true }: KbdProps) {
  const z = sizes[size];
  const inv = color === 'inverted';
  return (
    <Box
      component="kbd"
      sx={{
        fontFamily: 'inherit',
        fontSize: z.font,
        fontWeight: z.weight,
        lineHeight: 'normal',
        width: isHug ? 'auto' : z.box,
        minWidth: z.box,
        height: z.box,
        px: space(z.px),
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        whiteSpace: 'nowrap',
        userSelect: 'none',
        borderRadius: radius(z.radius),
        backgroundColor: inv ? c('c-key-inverted-surface') : c('c-key-surface'),
        color: inv ? c('c-key-inverted-type') : c('c-key-type'),
        border: `${stroke(0)} solid ${inv ? c('c-key-inverted-edge') : c('c-key-edge')}`,
      }}
    >
      {icon ? <Icon name={icon} size="s" style={{ width: z.icon, height: z.icon }} /> : children}
    </Box>
  );
}
