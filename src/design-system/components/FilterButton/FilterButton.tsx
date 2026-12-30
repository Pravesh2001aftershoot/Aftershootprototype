import { Box, ButtonBase, type ButtonBaseProps } from '@mui/material';
import { forwardRef, type ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';

export interface FilterButtonProps extends Omit<ButtonBaseProps, 'children'> {
  label?: ReactNode;
  icon?: IconName;
  /** Count badge shown when > 0. */
  count?: number;
  /** Open or applied — raised surface + border + white text. */
  active?: boolean;
  /** Show a caret after the label (opens a menu). */
  caret?: boolean;
  tooltip?: string;
  iconFilled?: boolean;
}

/** 28px filter trigger used in the workspace filter bar (v2 Chip, size s: selected = edge-3 + type-1). */
export const FilterButton = forwardRef<HTMLButtonElement, FilterButtonProps>(function FilterButton(
  { label, icon, count, active, caret, tooltip, iconFilled, sx, ...rest },
  ref,
) {
  const btn = (
    <ButtonBase
      ref={ref}
      aria-pressed={active}
      aria-label={typeof label === 'string' ? label : tooltip}
      sx={[
        {
          height: 28, px: label ? space(8) : space(6), gap: space(6), flexShrink: 0,
          borderRadius: radius('lg'),
          border: `${stroke(2)} solid ${active ? c('c-filter-edge-active') : 'transparent'}`,
          backgroundColor: active ? c('c-filter-surface-active') : 'transparent',
          color: active ? c('c-filter-type-active') : c('c-filter-type'),
          ...textStyle('12-m'),
          whiteSpace: 'nowrap',
          '&:hover:not(.Mui-disabled)': {
            color: c('c-filter-type-active'),
            backgroundColor: active ? c('c-filter-surface-active') : c('c-filter-surface-hover'),
            borderColor: active ? c('c-filter-edge-active') : c('c-filter-edge-hover'),
          },
          '&.Mui-focusVisible': { outline: `2px solid ${c('c-button-text-edge-focus')}`, outlineOffset: space(2) },
          '&.Mui-disabled': { color: c('c-filter-type-disable') },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {icon && <Icon name={icon} size="m" filled={iconFilled ?? active} />}
      {label}
      {!!count && count > 0 && (
        <Box
          component="span"
          sx={{
            minWidth: 16, height: 16, px: '4px', borderRadius: radius('full'), display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            backgroundColor: c('c-filter-badge-surface'), color: c('c-filter-badge-type'), ...textStyle('10-m'),
          }}
        >
          {count}
        </Box>
      )}
      {caret && <Icon name="caret-down" size="m" />}
    </ButtonBase>
  );
  return tooltip ? (
    <Tooltip title={tooltip}>
      <span style={{ display: 'inline-flex' }}>{btn}</span>
    </Tooltip>
  ) : (
    btn
  );
});
