import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { space, t, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

export interface EmptyStateProps {
  icon?: IconName;
  title: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
}

/** Centred empty state: XL icon, title, body, optional action. */
export function EmptyState({ icon = 'images', title, body, action }: EmptyStateProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: space(8), p: space(32), height: '100%', minHeight: 200 }}>
      <Icon name={icon} size="xl" color={t('ui-type-3')} />
      <Box sx={{ ...textStyle('heading-14sb'), color: t('ui-type-1') }}>{title}</Box>
      {body && <Box sx={{ ...textStyle('body-13r'), color: t('ui-type-3'), maxWidth: 360 }}>{body}</Box>}
      {action && <Box sx={{ mt: space(8) }}>{action}</Box>}
    </Box>
  );
}
