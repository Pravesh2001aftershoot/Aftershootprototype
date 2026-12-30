import { Box, ButtonBase, Snackbar } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { Kbd } from '../Kbd/Kbd';

/** v2 Toast variants: basic (no icon) · info · success · error · warning. */
export type ToastVariant = 'basic' | 'info' | 'success' | 'error' | 'warning';

export interface ToastProps {
  open: boolean;
  message: ReactNode;
  /** Second, dimmer line (e.g. "DSC03014.ARW · Editing"). Prototype extension. */
  detail?: ReactNode;
  variant?: ToastVariant;
  /** Overrides the variant's icon (v2 "Custom Icon"). */
  icon?: IconName;
  actionLabel?: string;
  actionShortcut?: string;
  onAction?: () => void;
  onClose?: () => void;
  /** Show the close (x) button. */
  closable?: boolean;
  /** ms; 2600 default, 5000 when there is an action. */
  duration?: number;
}

const variantIcon: Record<Exclude<ToastVariant, 'basic'>, IconName> = {
  info: 'info', success: 'check-circle', error: 'x-circle', warning: 'warning-circle',
};

/** Inverse toast, bottom centre, 24px from the edge. One at a time (Aftershoot DS v2 Toast). */
export function Toast({ open, message, detail, variant = 'basic', icon, actionLabel, actionShortcut, onAction, onClose, closable, duration }: ToastProps) {
  const glyph = icon ?? (variant === 'basic' ? undefined : variantIcon[variant]);
  const iconColor = variant === 'basic' ? c('c-toast-type') : c(`c-toast-icon-${variant}`);
  return (
    <Snackbar
      open={open}
      onClose={(_, reason) => reason !== 'clickaway' && onClose?.()}
      autoHideDuration={duration ?? (actionLabel ? 5000 : 2600)}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={{ bottom: { xs: 72, sm: 24 } }}
    >
      <Box
        role="status"
        sx={{
          display: 'inline-flex', alignItems: 'center', gap: space(4), p: space(10),
          minHeight: 36, maxWidth: `calc(100vw - (${space(24)} * 2))`,
          borderRadius: radius('sm'), backgroundColor: c('c-toast-surface'), color: c('c-toast-type'),
          ...textStyle('12-m'),
        }}
      >
        {glyph && <Icon name={glyph} size="l" filled color={iconColor} style={{ marginLeft: -2 }} />}
        <Box sx={{ minWidth: 0, flex: '1 1 auto' }}>
          <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{message}</Box>
          {detail && <Box sx={{ ...textStyle('12-r'), color: c('c-toast-icon-info') }}>{detail}</Box>}
        </Box>
        {actionLabel && (
          <ButtonBase
            onClick={onAction}
            sx={{ ...textStyle('12-m'), ml: space(8), color: c('c-toast-action-type'), gap: space(6), borderRadius: radius('sm'), px: space(2) }}
          >
            {actionLabel}
            {actionShortcut && <Kbd color="inverted">{actionShortcut}</Kbd>}
          </ButtonBase>
        )}
        {closable && (
          <ButtonBase aria-label="Close" onClick={onClose} sx={{ ml: space(4), color: c('c-toast-close'), borderRadius: radius('sm'), '&:hover': { color: c('c-toast-type') } }}>
            <Icon name="x" size="m" />
          </ButtonBase>
        )}
      </Box>
    </Snackbar>
  );
}
