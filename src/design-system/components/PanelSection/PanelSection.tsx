import { Box, ButtonBase, Collapse } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { c, space, textStyle } from '../../tokens';
import { Icon } from '../Icon/Icon';

export interface PanelSectionProps {
  title: ReactNode;
  /** Right-aligned header controls (eye, reset, toggles). */
  actions?: ReactNode;
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onToggle?: (open: boolean) => void;
  children?: ReactNode;
  /** Remove the bottom divider. */
  last?: boolean;
  /** Small inline info after the title, e.g. a count or "New" tag. */
  adornment?: ReactNode;
}

/** Collapsible side-panel section: caret · uppercase title · actions. */
export function PanelSection({ title, actions, defaultOpen = true, open: openProp, onToggle, children, last, adornment }: PanelSectionProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const toggle = () => {
    setInner(!open);
    onToggle?.(!open);
  };
  return (
    <Box sx={{ borderBottom: last ? 'none' : `var(--ui-stroke-2) solid ${c('c-divider')}`, py: space(8) }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(4), minHeight: 28 }}>
        <ButtonBase
          onClick={toggle}
          aria-expanded={open}
          sx={{ gap: space(4), flex: 1, justifyContent: 'flex-start', color: c('c-panel-section-title'), ...textStyle('11-sb', { uppercase: true }), minWidth: 0 }}
        >
          <Icon name="caret-down" size="m" style={{ transform: open ? 'none' : 'rotate(-90deg)', transition: 'transform .2s' }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
          {adornment}
        </ButtonBase>
        {actions && <Box sx={{ display: 'flex', alignItems: 'center', gap: space(2) }}>{actions}</Box>}
      </Box>
      <Collapse in={open} unmountOnExit>
        <Box sx={{ pt: space(8), display: 'flex', flexDirection: 'column', gap: space(6) }}>{children}</Box>
      </Collapse>
    </Box>
  );
}
