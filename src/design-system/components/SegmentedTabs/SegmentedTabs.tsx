import { Box, ButtonBase } from '@mui/material';
import { c, radius, space, stroke, textStyle, type TextStyleName } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';

export interface SegmentedOption<V extends string> {
  value: V;
  label?: string;
  icon?: IconName;
  /** v2 Tab counter badge. */
  count?: number;
  tooltip?: string;
  shortcut?: string;
  disabled?: boolean;
  hidden?: boolean;
}

/**
 * v2 Tabs variants: `fill` (pill track, default) · `bottomStroke` (underline).
 * `icon` (prototype extension) = icon-only segments without a track (view switches).
 */
export type TabsVariant = 'fill' | 'bottomStroke' | 'icon';
/** v2 Tabs sizes (tab height): xs 20 · s 24 · m 36. The fill track adds 2px around. */
export type TabsSize = 'xs' | 's' | 'm';

export interface SegmentedTabsProps<V extends string> {
  value: V;
  options: SegmentedOption<V>[];
  onChange: (value: V) => void;
  variant?: TabsVariant;
  size?: TabsSize;
  /** Section-label tabs (11px uppercase), e.g. workspace CULL / EDIT & RETOUCH. */
  uppercase?: boolean;
  ariaLabel?: string;
  fullWidth?: boolean;
}

const sizes: Record<TabsSize, { h: number; py: 4 | 6 | 10; pxFill: 8 | 12 | 16; pxStroke: 4 | 6 | 8; icon: 's' | 'm'; text: TextStyleName }> = {
  xs: { h: 20, py: 4, pxFill: 8, pxStroke: 6, icon: 's', text: '12-m' },
  s: { h: 24, py: 6, pxFill: 12, pxStroke: 4, icon: 's', text: '12-m' },
  m: { h: 36, py: 10, pxFill: 16, pxStroke: 8, icon: 'm', text: '12-sb' },
};

/** Tab group with one selected tab (Aftershoot DS v2 Tabs). Workspace tabs, view switch, list/grid. */
export function SegmentedTabs<V extends string>({
  value, options, onChange, variant = 'fill', size = 's', uppercase, ariaLabel, fullWidth,
}: SegmentedTabsProps<V>) {
  const z = sizes[size];
  const fill = variant === 'fill';
  const stroked = variant === 'bottomStroke';
  const visible = options.filter((o) => !o.hidden);
  return (
    <Box
      role="tablist"
      aria-label={ariaLabel}
      sx={{
        display: 'inline-flex', alignItems: 'stretch', flexShrink: 0,
        p: fill ? space(2) : 0,
        gap: stroked ? space(4) : variant === 'icon' ? space(2) : 0,
        borderRadius: radius('md'),
        backgroundColor: fill ? c('c-tabs-track') : 'transparent',
        width: fullWidth ? '100%' : undefined,
      }}
    >
      {visible.map((o, i) => {
        const sel = o.value === value;
        const nextSel = visible[i + 1]?.value === value;
        const iconOnly = !o.label;
        const btn = (
          <ButtonBase
            key={o.value}
            role="tab"
            aria-selected={sel}
            aria-label={o.label ? undefined : o.tooltip}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
            sx={{
              position: 'relative',
              flex: fullWidth ? 1 : undefined,
              height: z.h,
              minWidth: iconOnly ? z.h : undefined,
              px: iconOnly ? 0 : space(fill || variant === 'icon' ? z.pxFill : z.pxStroke),
              gap: space(4),
              borderRadius: stroked ? 0 : radius('sm'),
              color: sel ? c('c-tabs-item-type-selected') : c('c-tabs-item-type'),
              backgroundColor: sel && !stroked ? c('c-tabs-item-surface-selected') : 'transparent',
              borderBottom: stroked ? `${stroke(2)} solid ${sel ? c('c-tabs-indicator') : 'transparent'}` : undefined,
              ...textStyle(uppercase ? '11-sb' : z.text, { uppercase }),
              transition: 'background-color .3s cubic-bezier(0.4, 0, 0.2, 1), color .2s',
              whiteSpace: 'nowrap',
              // v2 fill: 1px divider between two unselected neighbours
              '&::after': fill && i < visible.length - 1 ? {
                content: '""', position: 'absolute', right: 0, top: '50%', height: 12, width: stroke(2),
                backgroundColor: c('c-tabs-divider'), transform: 'translateY(-50%)',
                opacity: sel || nextSel ? 0 : 1, transition: 'opacity .3s',
              } : undefined,
              '&:hover:not(.Mui-disabled)': sel ? {} : {
                color: c('c-tabs-item-type-hover'),
                backgroundColor: stroked ? 'transparent' : c('c-tabs-item-surface-hover'),
                '&::after': { opacity: 0 },
              },
              '&.Mui-focusVisible': { outline: `1px solid ${c('c-tabs-item-edge-focus')}`, outlineOffset: '-1px' },
              '&.Mui-disabled': { color: c('c-tabs-item-type-disable') },
            }}
          >
            {o.icon && <Icon name={o.icon} size={iconOnly && variant === 'icon' ? 'm' : z.icon} filled={sel} />}
            {o.label}
            {o.count !== undefined && (
              <Box
                component="span"
                sx={{
                  minWidth: 12, height: 12, px: space(4), borderRadius: radius('full'), display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: sel ? c('c-tabs-count-surface-selected') : c('c-tabs-count-surface'),
                  color: sel ? c('c-tabs-count-type-selected') : c('c-tabs-count-type'),
                  ...textStyle('10-m'),
                }}
              >
                {o.count}
              </Box>
            )}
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
