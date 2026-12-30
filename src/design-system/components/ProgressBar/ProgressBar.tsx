import { Box } from '@mui/material';
import { c, radius } from '../../tokens';

export interface ProgressBarProps {
  /** 0–1. */
  value: number;
  height?: 2 | 4 | 6;
  label?: string;
}

/** Determinate linear progress bar (ingest progress). */
export function ProgressBar({ value, height = 4, label = 'Progress' }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <Box
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      sx={{ width: '100%', height, borderRadius: radius('full'), backgroundColor: c('c-progress-track'), overflow: 'hidden' }}
    >
      <Box sx={{ width: `${pct}%`, height: '100%', backgroundColor: c('c-progress-fill'), transition: 'width .1s linear' }} />
    </Box>
  );
}
