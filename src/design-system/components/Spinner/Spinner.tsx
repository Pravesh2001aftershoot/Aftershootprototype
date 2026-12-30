import { Box } from '@mui/material';
import { c } from '../../tokens';

export interface SpinnerProps {
  /** Diameter in px. */
  size?: number;
  /** Ring colour; defaults to the spinner component token. */
  color?: string;
  label?: string;
}

/** Indeterminate circular spinner. */
export function Spinner({ size = 16, color = c('c-spinner'), label = 'Loading' }: SpinnerProps) {
  return (
    <Box
      role="progressbar"
      aria-label={label}
      sx={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: `${Math.max(1.5, size / 12)}px solid ${color}`,
        borderTopColor: 'transparent',
        animation: 'ds-spin .8s linear infinite',
        flexShrink: 0,
        opacity: 0.9,
      }}
    />
  );
}
