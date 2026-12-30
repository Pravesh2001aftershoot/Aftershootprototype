import { Box, Dialog as MuiDialog, useMediaQuery, useTheme, type DialogProps as MuiDialogProps } from '@mui/material';
import { useId, type ReactNode } from 'react';
import { c, space, stroke } from '../../tokens';
import { IconButton } from '../IconButton/IconButton';
import { Text } from '../Text/Text';

/** v2 Modal sizes (width): 2xs 384 · xs 448 · sm 512 · md 672 · lg 800 · xl 1028 · 2xl 1260. */
export type DialogSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
const widths: Record<DialogSize, number> = { '2xs': 384, xs: 448, sm: 512, md: 672, lg: 800, xl: 1028, '2xl': 1260 };

export interface DialogProps extends Omit<MuiDialogProps, 'title' | 'maxWidth'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  size?: DialogSize;
  /** Stretch to the viewport width (minus margins), as v2 `fullWidth`. */
  fullWidth?: boolean;
  /** Shows a back arrow before the title. */
  onBack?: () => void;
  footer?: ReactNode;
  /** Near-black surface used by the New Album dialog. */
  tone?: 'default' | 'deep';
  /** Hide the header row entirely (custom layouts). */
  bare?: boolean;
  /** Close on Escape (default true). */
  closeOnEscape?: boolean;
  /** Close when the scrim is clicked (default true). */
  closeOnBackdropClick?: boolean;
  /** Extra styles for the dialog surface. */
  paperSx?: object;
}

/**
 * Modal dialog (Aftershoot DS v2 Modal). Closes on Escape, backdrop and X. Becomes full-screen below the `sm` breakpoint.
 */
export function Dialog({
  title, subtitle, size = 'sm', fullWidth, onBack, footer, tone = 'default', bare, closeOnEscape = true, closeOnBackdropClick = true,
  onClose, children, paperSx, 'aria-label': ariaLabel, ...rest
}: DialogProps) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const px = fullWidth ? '100%' : widths[size];
  const titleId = useId();
  return (
    <MuiDialog
      fullScreen={mobile}
      onClose={(e, reason) => {
        if (reason === 'escapeKeyDown' && !closeOnEscape) return;
        if (reason === 'backdropClick' && !closeOnBackdropClick) return;
        onClose?.(e, reason);
      }}
      maxWidth={false}
      aria-labelledby={title ? titleId : undefined}
      slotProps={{
        paper: {
        'aria-label': ariaLabel,
        sx: {
          width: mobile ? '100%' : px,
          maxWidth: mobile ? '100%' : 'calc(100vw - 32px)',
          maxHeight: mobile ? '100%' : '90vh',
          m: mobile ? 0 : 2,
          borderRadius: mobile ? 0 : tone === 'deep' ? 'var(--ui-rounded-3xl)' : 'var(--ui-rounded-2xl)',
          backgroundColor: tone === 'deep' ? c('c-dialog-surface-wide') : c('c-dialog-surface'),
          display: 'flex',
          flexDirection: 'column',
          ...paperSx,
        },
        },
      }}
      {...rest}
    >
      {!bare && (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: space(8), p: `${space(16)} ${space(16)} ${space(12)} ${space(20)}` }}>
          {onBack && <IconButton icon="arrow-left" label="Back" onClick={onBack} size="sm" />}
          <Box sx={{ flex: 1, minWidth: 0, pt: '4px' }}>
            {title && <Text id={titleId} variant="16-sb" color="full" component="h2">{title}</Text>}
            {subtitle && <Text variant="13-r" color="secondary" component="p" sx={{ mt: space(4) }}>{subtitle}</Text>}
          </Box>
          {onClose && <IconButton icon="x" label="Close" size="sm" onClick={(e) => onClose(e, 'backdropClick')} />}
        </Box>
      )}
      <Box sx={{ flex: 1, overflowY: 'auto', px: bare ? 0 : space(20), pb: bare ? 0 : space(16) }}>{children}</Box>
      {footer && (
        <Box
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: space(8), flexWrap: 'wrap',
            px: space(20), py: space(12), borderTop: `${stroke(2)} solid ${c('c-divider')}`,
          }}
        >
          {footer}
        </Box>
      )}
    </MuiDialog>
  );
}
