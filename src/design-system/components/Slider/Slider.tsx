import { Box, Slider as MuiSlider, type SliderProps as MuiSliderProps } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { c, space, textStyle } from '../../tokens';

export interface SliderProps extends Omit<MuiSliderProps, 'onChange' | 'value'> {
  value: number;
  onChange: (value: number) => void;
  /** Fill from this value instead of from min (e.g. 0 on a −100…+100 slider). */
  origin?: number;
  /** CSS gradient for colour tracks (temperature, tint, hue). Disables the fill. */
  gradient?: string;
  accent?: boolean;
  /** v2 sizes: medium (4px track, 6×16 thumb) · small (2px track, 5×12 thumb). */
  size?: 'small' | 'medium';
}

const sliderSizes = {
  medium: { track: 4, thumbW: 6, thumbH: 16, hoverW: 8, hoverH: 18 },
  small: { track: 2, thumbW: 5, thumbH: 12, hoverW: 6, hoverH: 14 },
} as const;

/** Thin slider with a pill handle (Aftershoot DS v2 Slider). */
export function Slider({ value, onChange, origin, gradient, accent, size = 'medium', min = 0, max = 100, disabled, sx, ...rest }: SliderProps) {
  const z = sliderSizes[size];
  const o = origin ?? min;
  const pct = (x: number) => ((x - min) / (max - min)) * 100;
  const from = Math.min(pct(o), pct(value));
  const to = Math.max(pct(o), pct(value));
  return (
    <MuiSlider
      value={value}
      min={min}
      max={max}
      onChange={(_, v) => onChange(v as number)}
      track={false}
      disabled={disabled}
      sx={[
        {
          height: z.track,
          py: '7px !important',
          color: c('c-slider-thumb'),
          '& .MuiSlider-rail': {
            opacity: 1,
            height: z.track,
            background: disabled ? c('c-slider-track-disable') : gradient
              ? gradient
              : `linear-gradient(to right, ${c('c-slider-track')} ${from}%, ${accent ? c('c-slider-fill-accent') : c('c-slider-fill')} ${from}%, ${accent ? c('c-slider-fill-accent') : c('c-slider-fill')} ${to}%, ${c('c-slider-track')} ${to}%)`,
          },
          '& .MuiSlider-thumb': {
            width: z.thumbW,
            height: z.thumbH,
            borderRadius: 2,
            backgroundColor: disabled ? c('c-slider-thumb-disable') : c('c-slider-thumb'),
            boxShadow: `0 0 0 3px ${c('c-slider-thumb-halo')}`,
            transition: 'width .15s, height .15s',
            '&:hover, &.Mui-focusVisible, &.Mui-active': { boxShadow: `0 0 0 3px ${c('c-slider-thumb-halo')}`, width: z.hoverW, height: z.hoverH },
            '&::before': { display: 'none' },
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}

export interface SliderRowProps {
  label: ReactNode;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Value restored by double-click / clicking "Reset". */
  defaultValue?: number;
  gradient?: string;
  disabled?: boolean;
  /** Format the readout. */
  format?: (v: number) => string;
  /** Highlight the row (e.g. a speed-edit key is held). */
  focused?: boolean;
}

/**
 * Editing slider row: 106px label · track · 36px readout.
 * Hover the label after a change to reveal "Reset"; double-click the track to reset.
 */
export function SliderRow({
  label, value, onChange, min = -100, max = 100, step = 1, defaultValue = 0, gradient, disabled, format, focused,
}: SliderRowProps) {
  const [hover, setHover] = useState(false);
  const changed = value !== defaultValue;
  const lit = hover || focused;
  const readout = format ? format(value) : value > 0 && min < 0 ? `+${value}` : `${value}`;
  return (
    <Box
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      sx={{
        display: 'grid', gridTemplateColumns: '96px 1fr 40px', alignItems: 'center', columnGap: space(10), minHeight: 24,
        pointerEvents: disabled ? 'none' : undefined,
        ...textStyle('12-r'),
      }}
    >
      <Box
        component="button"
        type="button"
        disabled={disabled}
        onClick={() => changed && onChange(defaultValue)}
        sx={{
          all: 'unset', cursor: changed ? 'pointer' : 'default', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          color: disabled ? c('c-slider-label-disable') : lit ? c('c-slider-label-focus') : c('c-slider-label'), transition: 'color .2s',
        }}
      >
        {hover && changed ? 'Reset' : label}
      </Box>
      <Box onDoubleClick={() => onChange(defaultValue)}>
        <Slider value={value} min={min} max={max} step={step} disabled={disabled} onChange={onChange} origin={min < 0 ? 0 : defaultValue} gradient={gradient} aria-label={typeof label === 'string' ? label : undefined} />
      </Box>
      <Box sx={{ textAlign: 'right', color: disabled ? c('c-slider-label-disable') : lit ? c('c-slider-label-focus') : c('c-slider-label'), fontVariantNumeric: 'tabular-nums' }}>{readout}</Box>
    </Box>
  );
}
