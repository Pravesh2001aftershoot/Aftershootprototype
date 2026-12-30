import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { radius, t, textStyle } from '../../tokens';

export interface KbdProps {
  children: ReactNode;
  /** Use on inverse (light) surfaces such as tooltips. */
  inverse?: boolean;
}

/** Keyboard-key badge used in tooltips, menus and the shortcuts list. */
export function Kbd({ children, inverse }: KbdProps) {
  return (
    <Box
      component="kbd"
      sx={{
        ...textStyle('label-10m'),
        minWidth: 16,
        height: 16,
        px: '4px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius('sm'),
        bgcolor: inverse ? t('ui-surface-1--inverse') : t('ui-surface-3'),
        color: inverse ? t('ui-type-1--inverse') : t('ui-type-1'),
        border: `var(--ui-stroke-2) solid ${inverse ? t('ui-type-2--inverse') : t('ui-edge-5')}`,
        fontFamily: 'inherit',
      }}
    >
      {children}
    </Box>
  );
}
