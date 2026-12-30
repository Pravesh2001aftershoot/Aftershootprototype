import { Box } from '@mui/material';
import { c, radius } from '../../tokens';

/** v2 ProgressBar states: the fill colour follows the state. */
export type ProgressState = 'default' | 'inProgress' | 'completed' | 'success' | 'error';

export interface ProgressBarProps {
  /** 0–1. Ignored when `variant="indeterminate"`. */
  value?: number;
  /** v2 sizes: sm 2px · md 4px track. */
  size?: 'sm' | 'md';
  state?: ProgressState;
  variant?: 'determinate' | 'indeterminate';
  label?: string;
}

const fill: Record<ProgressState, string> = {
  default: c('c-progress-fill'),
  inProgress: c('c-progress-fill'),
  completed: c('c-progress-fill'),
  success: c('c-progress-fill-success'),
  error: c('c-progress-fill-error'),
};

/** Linear progress bar (Aftershoot DS v2 ProgressBar track). */
export function ProgressBar({ value = 0, size = 'md', state = 'default', variant = 'determinate', label = 'Progress' }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const indeterminate = variant === 'indeterminate';
  return (
    <Box
      role="progressbar"
      aria-label={label}
      aria-valuenow={indeterminate ? undefined : Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      sx={{ position: 'relative', width: '100%', height: size === 'sm' ? 2 : 4, borderRadius: radius('full'), backgroundColor: c('c-progress-track'), overflow: 'hidden' }}
    >
      <Box
        sx={{
          height: '100%', backgroundColor: fill[state],
          ...(indeterminate
            ? {
              width: '40%',
              animation: 'ds-progress-indeterminate 1.1s ease-in-out infinite',
              '@keyframes ds-progress-indeterminate': { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(250%)' } },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none', transform: 'translateX(-50%)' },
            }
            : { width: `${pct}%`, transition: 'width .1s linear' }),
        }}
      />
    </Box>
  );
}
