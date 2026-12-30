import { Box, ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

/** v2 AlertBanner variants. */
export type BannerVariant = 'neutral' | 'success' | 'info' | 'warning' | 'error';

export interface BannerAction {
  label: string;
  onClick: () => void;
}

export interface BannerProps {
  header: ReactNode;
  message?: ReactNode;
  variant?: BannerVariant;
  /** Icon override; `false` hides it. Defaults to the variant's icon. */
  icon?: IconName | false;
  /** Text actions (v2 renders them inline on the right, or under the text when vertical). */
  actions?: BannerAction[];
  /** Shows the dismiss (x) button. */
  onClose?: () => void;
  /** horizontal: actions beside the text · vertical: actions under it. */
  alignment?: 'horizontal' | 'vertical';
}

const defaultIcon: Record<BannerVariant, IconName> = {
  neutral: 'info', success: 'check-circle', info: 'info', warning: 'warning-circle', error: 'x-circle',
};

/** Inline alert / hint banner (Aftershoot DS v2 AlertBanner). */
export function Banner({ header, message, variant = 'neutral', icon, actions, onClose, alignment = 'horizontal' }: BannerProps) {
  const vertical = alignment === 'vertical';
  const glyph = icon === false ? null : (icon ?? defaultIcon[variant]);
  return (
    <Box
      role={variant === 'error' || variant === 'warning' ? 'alert' : 'note'}
      sx={{
        display: 'flex', alignItems: 'flex-start', gap: space(vertical ? 8 : 20), py: space(8), px: space(10), borderRadius: radius('md'),
        backgroundColor: c(`c-banner-${variant}-surface`), border: `${stroke(2)} solid ${c(`c-banner-${variant}-edge`)}`,
        color: c('c-banner-type'),
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: space(8), flex: '1 1 auto', minWidth: 0 }}>
        {glyph && <Icon name={glyph} size="m" filled color={c(`c-banner-${variant}-icon`)} />}
        <Box sx={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: vertical ? 'stretch' : 'center', gap: space(vertical ? 8 : 20), flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(vertical ? 4 : 2), flex: 1, minWidth: 0 }}>
            <Box sx={{ ...textStyle('12-m'), color: c('c-banner-type') }}>{header}</Box>
            {message && <Box sx={{ ...textStyle('12-r'), color: c('c-banner-body-type') }}>{message}</Box>}
          </Box>
          {actions && actions.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), flexShrink: 0 }}>
              {actions.map((a) => (
                <ButtonBase key={a.label} onClick={a.onClick} sx={{ ...textStyle('12-m'), color: c('c-banner-type'), textDecoration: 'underline', textUnderlineOffset: 3, borderRadius: radius('sm') }}>
                  {a.label}
                </ButtonBase>
              ))}
            </Box>
          )}
        </Box>
      </Box>
      {onClose && (
        <ButtonBase aria-label="Dismiss" onClick={onClose} sx={{ flexShrink: 0, color: c('c-banner-body-type'), borderRadius: radius('sm') }}>
          <Icon name="x" size="m" />
        </ButtonBase>
      )}
    </Box>
  );
}
