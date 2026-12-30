import { Box, ButtonBase } from '@mui/material';
import { c, radius, space, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';

export interface SegmentedOption<V extends string> {
  value: V;
  label?: string;
  icon?: IconName;
  tooltip?: string;
  shortcut?: string;
  disabled?: boolean;
  hidden?: boolean;
}

export interface SegmentedTabsProps<V extends string> {
  value: V;
  options: SegmentedOption<V>[];
  onChange: (value: V) => void;
  /** `caps` = 11px uppercase tabs (workspace CULL / EDIT & RETOUCH). */
  variant?: 'caps' | 'default' | 'icon';
  size?: 24 | 28 | 32;
  ariaLabel?: string;
  fullWidth?: boolean;
}

/** Pill track with one selected segment. Used for workspace tabs, view switch, list/grid. */
export function SegmentedTabs<V extends string>({ value, options, onChange, variant = 'default', size = 28, ariaLabel, fullWidth }: SegmentedTabsProps<V>) {
  return (
    <Box
      role="tablist"
      aria-label={ariaLabel}
      sx={{
        display: 'inline-flex', p: '2px', gap: '2px', borderRadius: radius('lg'),
        backgroundColor: variant === 'icon' ? 'transparent' : c('c-tabs-track'),
        width: fullWidth ? '100%' : undefined, height: size, flexShrink: 0,
      }}
    >
      {options.filter((o) => !o.hidden).map((o) => {
        const sel = o.value === value;
        const btn = (
          <ButtonBase
            key={o.value}
            role="tab"
            aria-selected={sel}
            aria-label={o.label ?? o.tooltip}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
            sx={{
              flex: fullWidth ? 1 : undefined,
              px: o.label ? space(variant === 'caps' ? 12 : 10) : 0,
              width: o.label ? undefined : size - 4,
              gap: space(6),
              borderRadius: radius('md'),
              color: sel ? c('c-tabs-item-type-selected') : c('c-tabs-item-type'),
              backgroundColor: sel ? c('c-tabs-item-surface-selected') : 'transparent',
              ...textStyle(variant === 'caps' ? 'subheading-11sb' : 'label-12m'),
              transition: 'background-color .2s, color .2s',
              whiteSpace: 'nowrap',
              '&:hover': { color: c('c-tabs-item-type-selected') },
              '&.Mui-disabled': { opacity: 0.4 },
            }}
          >
            {o.icon && <Icon name={o.icon} size="m" filled={sel} />}
            {o.label}
          </ButtonBase>
        );
        return o.tooltip ? (
          <Tooltip key={o.value} title={o.tooltip} shortcut={o.shortcut}>
            <span style={{ display: 'flex', flex: fullWidth ? 1 : undefined }}>{btn}</span>
          </Tooltip>
        ) : (
          btn
        );
      })}
    </Box>
  );
}
