import { Box, ButtonBase } from '@mui/material';
import { useRef, useState } from 'react';
import { c, Icon, Kbd, radius, space, stroke, t, textStyle } from '../../../design-system';
import type { RailItem } from '../contracts';

export interface RailProps {
  items: RailItem[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  /** vertical (desktop, right edge) or horizontal (mobile bottom bar). */
  orientation?: 'vertical' | 'horizontal';
}

const LABEL_DELAY_MS = 700;

/**
 * Right-hand tool rail. 52px wide, 36px buttons, 20px icons.
 * A label pill slides out to the left after a long hover; once one is open the
 * others open instantly until the pointer leaves the rail.
 */
export function Rail({ items, selectedKey, onSelect, orientation = 'vertical' }: RailProps) {
  const vertical = orientation === 'vertical';
  const [hover, setHover] = useState<string | null>(null);
  const [labelsWarm, setLabelsWarm] = useState(false);
  const [showLabel, setShowLabel] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const enter = (key: string) => {
    setHover(key);
    window.clearTimeout(timer.current);
    if (!vertical) return;
    if (labelsWarm) setShowLabel(key);
    else
      timer.current = window.setTimeout(() => {
        setShowLabel(key);
        setLabelsWarm(true);
      }, LABEL_DELAY_MS);
  };
  const leaveRail = () => {
    window.clearTimeout(timer.current);
    setHover(null);
    setShowLabel(null);
    setLabelsWarm(false);
  };

  const top = items.filter((i) => i.position !== 'bottom');
  const bottom = items.filter((i) => i.position === 'bottom');

  const button = (item: RailItem) => {
    const selected = item.key === selectedKey || !!item.active;
    const hovered = hover === item.key;
    return (
      <Box key={item.key} sx={{ position: 'relative', display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center' }}>
        {item.dividerBefore && (
          <Box sx={vertical ? { width: 24, height: '1px', my: space(6), bgcolor: c('c-divider') } : { width: '1px', height: 24, mx: space(6), bgcolor: c('c-divider') }} />
        )}
        <ButtonBase
          aria-label={item.label}
          aria-pressed={selected}
          onMouseEnter={() => enter(item.key)}
          onMouseLeave={() => setHover(null)}
          onClick={() => (item.action ? item.action() : onSelect(item.key))}
          sx={{
            width: 36,
            height: 36,
            borderRadius: radius('lg'),
            color: selected || hovered ? c('c-icon-button-icon-selected') : c('c-icon-button-icon'),
            backgroundColor: selected ? c('c-icon-button-surface-selected') : hovered ? c('c-icon-button-surface-hover') : 'transparent',
            border: `${stroke(1)} solid ${selected ? c('c-icon-button-edge-selected') : 'transparent'}`,
            transition: 'background-color .2s, color .2s',
            '& .material-symbols-outlined': { transition: 'transform .35s ease, font-variation-settings .3s ease' },
            '&:hover .material-symbols-outlined': { transform: 'rotate(-8deg) scale(1.08)' },
          }}
        >
          <Icon name={item.icon} size="lg" filled={selected || hovered} color={item.tone === 'brand' && hovered ? t('ui-type-accent') : undefined} />
        </ButtonBase>
        {vertical && showLabel === item.key && (
          <Box
            role="tooltip"
            sx={{
              position: 'absolute',
              right: 'calc(100% + 6px)',
              top: item.dividerBefore ? 13 : 0,
              height: 36,
              px: space(12),
              display: 'flex',
              alignItems: 'center',
              gap: space(8),
              whiteSpace: 'nowrap',
              borderRadius: radius('lg'),
              backgroundColor: t('ui-surface-2'),
              border: `${stroke(2)} solid ${t('ui-edge-6')}`,
              color: item.tone === 'brand' ? t('ui-type-accent') : t('ui-type-1'),
              ...textStyle('label-12m'),
              zIndex: 20,
              pointerEvents: 'none',
              animation: 'rail-label-in .18s ease-out',
              '@keyframes rail-label-in': { from: { opacity: 0, transform: 'translateX(6px)' }, to: { opacity: 1, transform: 'none' } },
            }}
          >
            {item.label}
            {item.shortcut && <Kbd inverse>{item.shortcut}</Kbd>}
          </Box>
        )}
      </Box>
    );
  };

  return (
    <Box
      component="nav"
      aria-label="Tools"
      onMouseLeave={leaveRail}
      sx={
        vertical
          ? {
              width: 52, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between',
              py: space(8), backgroundColor: c('c-rail-surface'), borderLeft: `${stroke(2)} solid ${c('c-divider')}`,
            }
          : {
              height: 56, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-around', px: space(8),
              backgroundColor: c('c-rail-surface'), borderTop: `${stroke(2)} solid ${c('c-divider')}`,
              pb: 'env(safe-area-inset-bottom)',
            }
      }
    >
      <Box sx={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: space(4) }}>{top.map(button)}</Box>
      <Box sx={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: space(4) }}>{bottom.map(button)}</Box>
    </Box>
  );
}
