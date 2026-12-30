import { Box, ButtonBase, Snackbar } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, textStyle } from '../../tokens';
import { Kbd } from '../Kbd/Kbd';

export interface ToastProps {
  open: boolean;
  message: ReactNode;
  /** Second, dimmer line (e.g. "DSC03014.ARW · Editing"). */
  detail?: ReactNode;
  actionLabel?: string;
  actionShortcut?: string;
  onAction?: () => void;
  onClose?: () => void;
  /** ms; 2600 default, 5000 when there is an action. */
  duration?: number;
}

/** Light toast, bottom centre, 24px from the edge. One at a time. */
export function Toast({ open, message, detail, actionLabel, actionShortcut, onAction, onClose, duration }: ToastProps) {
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
          display: 'flex', alignItems: 'center', gap: space(12), px: space(12), py: space(8),
          minHeight: 36, maxWidth: 'calc(100vw - 32px)',
          borderRadius: radius('lg'), backgroundColor: c('c-toast-surface'), color: c('c-toast-type'),
          boxShadow: '0 8px 24px rgba(0,0,0,.35)',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ ...textStyle('label-13m') }}>{message}</Box>
          {detail && <Box sx={{ ...textStyle('body-12r'), opacity: 0.6 }}>{detail}</Box>}
        </Box>
        {actionLabel && (
          <ButtonBase
            onClick={onAction}
            sx={{ ...textStyle('label-13m'), color: c('c-toast-action-type'), gap: space(6), borderRadius: radius('sm'), px: space(4) }}
          >
            {actionLabel}
            {actionShortcut && <Kbd inverse>{actionShortcut}</Kbd>}
          </ButtonBase>
        )}
      </Box>
    </Snackbar>
  );
}
