import { Box, Dialog as MuiDialog, useMediaQuery, useTheme, type DialogProps as MuiDialogProps } from '@mui/material';
import { useId, type ReactNode } from 'react';
import { c, space, stroke } from '../../tokens';
import { IconButton } from '../IconButton/IconButton';
import { Text } from '../Text/Text';

/** compact 540 · regular 700 · wide 988 (from the import UI kit), or any px number. */
export type DialogWidth = 'compact' | 'regular' | 'wide' | number;
const widths = { compact: 540, regular: 700, wide: 988 } as const;

export interface DialogProps extends Omit<MuiDialogProps, 'title' | 'maxWidth'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  width?: DialogWidth;
  /** Shows a back arrow before the title. */
  onBack?: () => void;
  footer?: ReactNode;
  /** Near-black surface used by the New Album dialog. */
  tone?: 'default' | 'deep';
  /** Hide the header row entirely (custom layouts). */
  bare?: boolean;
  /** Close on Escape (default true). */
  escapeCloses?: boolean;
  /** Extra styles for the dialog surface. */
  paperSx?: object;
}

/**
 * Modal dialog. Closes on Escape, backdrop and X. Becomes full-screen below the `sm` breakpoint.
 */
export function Dialog({
  title, subtitle, width = 'compact', onBack, footer, tone = 'default', bare, escapeCloses = true,
  onClose, children, paperSx, ...rest
}: DialogProps) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const px = typeof width === 'number' ? width : widths[width];
  const titleId = useId();
  return (
    <MuiDialog
      fullScreen={mobile}
      onClose={(e, reason) => {
        if (reason === 'escapeKeyDown' && !escapeCloses) return;
        onClose?.(e, reason);
      }}
      maxWidth={false}
      aria-labelledby={title ? titleId : undefined}
      slotProps={{
        paper: {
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
          {onBack && <IconButton icon="arrow_back" label="Back" onClick={onBack} size={28} />}
          <Box sx={{ flex: 1, minWidth: 0, pt: '4px' }}>
            {title && <Text id={titleId} variant="heading-16sb" color="ui-type-0" component="h2">{title}</Text>}
            {subtitle && <Text variant="body-13r" color="ui-type-2" component="p" sx={{ mt: space(4) }}>{subtitle}</Text>}
          </Box>
          {onClose && <IconButton icon="close" label="Close" size={28} onClick={(e) => onClose(e, 'backdropClick')} />}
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
