import { ButtonBase, type ButtonBaseProps } from '@mui/material';
import { forwardRef } from 'react';
import { c, radius, stroke, type IconSize } from '../../tokens';
import { Icon } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';

export interface IconButtonProps extends Omit<ButtonBaseProps, 'children'> {
  /** Material Symbols name. */
  icon: string;
  /** Accessible label; also the tooltip text unless `tooltip={false}`. */
  label: string;
  /** Box size in px. 24 default (toolbar), 28, 32, 36 (rail). */
  size?: 20 | 24 | 28 | 32 | 36;
  iconSize?: IconSize;
  /** Selected/active state: filled icon, raised surface and border. */
  selected?: boolean;
  tooltip?: boolean;
  shortcut?: string;
  /** Override icon colour (e.g. a status token). */
  color?: string;
  filled?: boolean;
}

/** Square icon-only button with built-in tooltip. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, size = 24, iconSize, selected, tooltip = true, shortcut, color, filled, sx, ...rest },
  ref,
) {
  const btn = (
    <ButtonBase
      ref={ref}
      aria-label={label}
      aria-pressed={selected}
      sx={[
        {
          width: size,
          height: size,
          flexShrink: 0,
          borderRadius: radius(size >= 32 ? 'lg' : 'md'),
          color: color ?? (selected ? c('c-icon-button-icon-selected') : c('c-icon-button-icon')),
          backgroundColor: selected ? c('c-icon-button-surface-selected') : 'transparent',
          border: `${stroke(1)} solid ${selected ? c('c-icon-button-edge-selected') : 'transparent'}`,
          transition: 'background-color .25s ease, color .25s ease',
          '&:hover': {
            color: color ?? c('c-icon-button-icon-hover'),
            backgroundColor: selected ? c('c-icon-button-surface-selected') : c('c-icon-button-surface-hover'),
          },
          '&:hover .material-symbols-outlined': { fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 20" },
          '&.Mui-disabled': { opacity: 0.5 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Icon name={icon} size={iconSize ?? (size >= 32 ? 'lg' : 'md')} filled={filled ?? selected} />
    </ButtonBase>
  );
  if (!tooltip) return btn;
  return (
    <Tooltip title={label} shortcut={shortcut}>
      <span style={{ display: 'inline-flex' }}>{btn}</span>
    </Tooltip>
  );
});
