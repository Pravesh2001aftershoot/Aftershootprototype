import { Box, type BoxProps } from '@mui/material';
import { c, textStyle, type TextStyleName } from '../../tokens';

/**
 * v2 Typography colours. full = strongest (type-0) … tertiary (type-3) is the faintest colour
 * that meets WCAG AA on surfaces 0–2. `quaternary` and `disabled` (type-4) are deliberately
 * below AA: use them only for disabled or purely decorative text.
 */
export type TextColor =
  | 'full' | 'primary' | 'secondary' | 'tertiary' | 'quaternary' | 'disabled'
  | 'white' | 'accent' | 'accent-inverse' | 'error' | 'success' | 'warning'
  | 'full-inverse' | 'primary-inverse' | 'secondary-inverse' | 'tertiary-inverse';

export interface TextProps extends Omit<BoxProps, 'color'> {
  /** v2 type scale: `{size}-{weight}` (sb semibold · m medium · r regular). */
  variant?: TextStyleName;
  /** v2 Typography colour, read through the `c-text-*` component tokens. */
  color?: TextColor;
  /** Truncate to one line with an ellipsis. */
  truncate?: boolean;
  /** Keep on one line without an ellipsis. */
  noWrap?: boolean;
  italic?: boolean;
  /** Section-label treatment: uppercase + 0.5px tracking (prototype extension). */
  uppercase?: boolean;
}

/** Typography primitive (Aftershoot DS v2 Typography). Always applies all four properties of a named text style. */
export function Text({ variant = '13-r', color = 'primary', truncate, noWrap, italic, uppercase, component = 'span', sx, ...rest }: TextProps) {
  return (
    <Box
      component={component}
      sx={[
        { ...textStyle(variant, { uppercase }), color: c(`c-text-${color}`), m: 0 },
        truncate ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 } : {},
        noWrap ? { whiteSpace: 'nowrap' } : {},
        italic ? { fontStyle: 'italic' } : {},
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}
