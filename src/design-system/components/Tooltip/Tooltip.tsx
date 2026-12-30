import { Tooltip as MuiTooltip, type TooltipProps as MuiTooltipProps } from '@mui/material';
import type { ReactElement, ReactNode } from 'react';
import { c, radius, space, textStyle } from '../../tokens';
import { Kbd } from '../Kbd/Kbd';

export interface TooltipProps extends Omit<MuiTooltipProps, 'title' | 'children'> {
  title: ReactNode;
  /** Keyboard shortcut shown as a key badge after the title, e.g. "L" or "⌘Z". */
  shortcut?: string;
  /** v2 TooltipV2: small (single line, 240 max) · big (rich content, 280 max). */
  variant?: 'small' | 'big';
  /** Tighter padding. */
  compact?: boolean;
  children: ReactElement;
}

const variants = {
  small: { radius: 'sm', py: 4, px: 6, max: 240, compact: [2, 4] },
  big: { radius: 'lg', py: 8, px: 10, max: 280, compact: [2, 2] },
} as const;

/** Inverse tooltip with an optional shortcut badge (Aftershoot DS v2 TooltipV2). */
export function Tooltip({ title, shortcut, variant = 'small', compact, children, slotProps, ...rest }: TooltipProps) {
  const v = variants[variant];
  const [py, px] = compact ? v.compact : [v.py, v.px];
  if (!title) return children;
  return (
    <MuiTooltip
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: space(6) }}>
          {title}
          {shortcut && <Kbd color="inverted">{shortcut}</Kbd>}
        </span>
      }
      slotProps={{
        ...slotProps,
        tooltip: {
          sx: {
            backgroundColor: c('c-tooltip-surface'),
            color: c('c-tooltip-type'),
            ...textStyle(variant === 'big' ? '12-r' : '12-m'),
            borderRadius: radius(v.radius),
            padding: `${space(py as 2 | 4 | 8)} ${space(px as 2 | 4 | 6 | 10)}`,
            maxWidth: v.max,
            minWidth: 40,
          },
        },
      }}
      {...rest}
    >
      {children}
    </MuiTooltip>
  );
}
