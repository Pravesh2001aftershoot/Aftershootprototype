import { Box, ButtonBase } from '@mui/material';
import { c, radius } from '../../tokens';
import { Icon } from '../Icon/Icon';

export type Rating = 0 | 1 | 2 | 3 | 4 | 5;

export const ratingSurface = (r: Rating) => c(`c-rating-surface-${r}` as const);

export const RATING_COLOR_NAME: Record<Rating, string> = { 5: 'Green', 4: 'Blue', 3: 'Yellow', 2: 'Red', 1: 'Purple', 0: 'None' };

export interface RatingChipProps {
  value: Rating;
  /** Click a star to set; clicking the current top star clears it. Omit for display-only. */
  onChange?: (value: Rating) => void;
  size?: 'sm' | 'md';
}

/** Coloured pill with five stars. The pill colour is the rating's colour label. */
export function RatingChip({ value, onChange, size = 'sm' }: RatingChipProps) {
  const star = size === 'sm' ? 12 : 16;
  return (
    <Box
      role={onChange ? 'radiogroup' : 'img'}
      aria-label={`${value} star${value === 1 ? '' : 's'}`}
      sx={{
        display: 'inline-flex', alignItems: 'center', gap: '1px', px: '4px', height: star + 6,
        borderRadius: radius('full'), backgroundColor: ratingSurface(value), transition: 'background-color .2s',
        flexShrink: 0,
      }}
    >
      {([1, 2, 3, 4, 5] as const).map((n) => {
        const on = n <= value;
        const icon = (
          <Icon name="star" filled size="s" style={{ width: star, height: star }} color={on ? c('c-rating-star-on') : c('c-rating-star-off')} />
        );
        return onChange ? (
          <ButtonBase
            key={n}
            component="span"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} star${n === 1 ? '' : 's'}`}
            onClick={(e) => {
              e.stopPropagation();
              onChange(n === value ? 0 : n);
            }}
            sx={{ borderRadius: '50%', '&:hover': { transform: 'scale(1.15)' }, transition: 'transform .1s' }}
          >
            {icon}
          </ButtonBase>
        ) : (
          <span key={n} style={{ display: 'inline-flex' }}>{icon}</span>
        );
      })}
    </Box>
  );
}
