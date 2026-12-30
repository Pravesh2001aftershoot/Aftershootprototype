import { Tooltip as MuiTooltip, type TooltipProps as MuiTooltipProps } from '@mui/material';
import type { ReactElement, ReactNode } from 'react';
import { space } from '../../tokens';
import { Kbd } from '../Kbd/Kbd';

export interface TooltipProps extends Omit<MuiTooltipProps, 'title' | 'children'> {
  title: ReactNode;
  /** Keyboard shortcut shown as a key badge after the title, e.g. "L" or "⌘Z". */
  shortcut?: string;
  children: ReactElement;
}

/** Inverse tooltip with an optional shortcut badge. */
export function Tooltip({ title, shortcut, children, ...rest }: TooltipProps) {
  if (!title) return children;
  return (
    <MuiTooltip
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: space(6) }}>
          {title}
          {shortcut && <Kbd inverse>{shortcut}</Kbd>}
        </span>
      }
      {...rest}
    >
      {children}
    </MuiTooltip>
  );
}
