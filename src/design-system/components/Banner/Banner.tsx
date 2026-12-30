import { Box, ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, t, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

export interface BannerProps {
  title: ReactNode;
  body?: ReactNode;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

/** Blue informational banner (multiple-cards hint, export nudge). */
export function Banner({ title, body, icon = 'info', actionLabel, onAction, onDismiss }: BannerProps) {
  return (
    <Box
      role="note"
      sx={{
        display: 'flex', gap: space(10), p: space(12), borderRadius: radius('lg'),
        backgroundColor: c('c-banner-info-surface'), border: `${stroke(2)} solid ${c('c-banner-info-edge')}`,
        color: c('c-banner-type'),
      }}
    >
      <Icon name={icon} size="m" filled color={t('ui-type-accent')} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ ...textStyle('label-12m'), color: t('ui-type-0') }}>{title}</Box>
        {body && <Box sx={{ ...textStyle('body-12r'), mt: space(2), color: t('ui-type-2') }}>{body}</Box>}
        {actionLabel && (
          <ButtonBase onClick={onAction} sx={{ ...textStyle('label-12m'), mt: space(6), color: t('ui-type-accent'), textDecoration: 'underline', textUnderlineOffset: 3 }}>
            {actionLabel}
          </ButtonBase>
        )}
      </Box>
      {onDismiss && (
        <ButtonBase aria-label="Dismiss" onClick={onDismiss} sx={{ alignSelf: 'flex-start', color: t('ui-type-2'), borderRadius: radius('sm') }}>
          <Icon name="x" size="m" />
        </ButtonBase>
      )}
    </Box>
  );
}
