import { Box, type BoxProps } from '@mui/material';
import { t, textStyle, type L1Token, type TextStyleName } from '../../tokens';

export interface TextProps extends Omit<BoxProps, 'color'> {
  /** Named text style from the type scale. */
  variant?: TextStyleName;
  /** Semantic text token. */
  color?: Extract<L1Token, `ui-type-${string}`>;
  /** Truncate to one line with an ellipsis. */
  truncate?: boolean;
}

/** Typography primitive. Always applies all four properties of a named text style. */
export function Text({ variant = 'body-13r', color = 'ui-type-1', truncate, component = 'span', sx, ...rest }: TextProps) {
  return (
    <Box
      component={component}
      sx={[
        { ...textStyle(variant), color: t(color), m: 0 },
        truncate ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 } : {},
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}
