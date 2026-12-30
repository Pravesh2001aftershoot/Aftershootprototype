import { Box, ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

export interface SelectableCardProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  selected?: boolean;
  onClick?: () => void;
  /** Top-right tag (e.g. "Recommended"). */
  badge?: ReactNode;
  /** Larger body (illustration, CTA) under the title. */
  children?: ReactNode;
  layout?: 'tile' | 'row';
  disabled?: boolean;
  /** Gradient title (One Click). */
  brand?: boolean;
  ariaLabel?: string;
}

/** Choice card — Create Album modes, cull modes, ingest routes. Selected = lighter fill + inset ring. */
export function SelectableCard({ title, description, icon, selected, onClick, badge, children, layout = 'tile', disabled, brand, ariaLabel }: SelectableCardProps) {
  const row = layout === 'row';
  return (
    <ButtonBase
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={ariaLabel}
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: row ? 'row' : 'column',
        alignItems: row ? 'center' : 'flex-start',
        justifyContent: row ? 'flex-start' : 'center',
        textAlign: 'left',
        gap: space(row ? 12 : 8),
        p: space(16),
        width: '100%',
        borderRadius: radius('xl'),
        backgroundColor: selected ? c('c-card-surface-selected') : c('c-card-surface'),
        boxShadow: `inset 0 0 0 ${stroke(selected ? 4 : 2)} ${selected ? c('c-card-edge-selected') : c('c-card-edge')}`,
        transition: 'background-color .2s, box-shadow .2s',
        '&:hover': { backgroundColor: c('c-card-surface-hover') },
        '&:hover .ds-card-icon': { transform: 'scale(1.08)' },
        '&.Mui-disabled': { color: c('c-card-type-disable'), '& .ds-card-icon, & .ds-card-title, & .ds-card-body': { color: c('c-card-type-disable') } },
      }}
    >
      {badge && <Box sx={{ position: 'absolute', top: space(8), right: space(8) }}>{badge}</Box>}
      {icon && (
        <Box className="ds-card-icon" sx={{ transition: 'transform .3s', color: c('c-card-icon'), display: 'flex' }}>
          <Icon name={icon} size="xl" filled={selected} />
        </Box>
      )}
      <Box sx={{ minWidth: 0, flex: row ? 1 : undefined }}>
        <Box
          className="ds-card-title"
          sx={{
            ...textStyle('13-sb'),
            color: c('c-card-title'),
            ...(brand ? { background: `linear-gradient(90deg, ${c('c-tag-brand-start')}, ${c('c-tag-brand-end')})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : {}),
          }}
        >
          {title}
        </Box>
        {description && <Box className="ds-card-body" sx={{ ...textStyle('12-r'), color: c('c-card-body'), mt: space(4) }}>{description}</Box>}
      </Box>
      {children}
    </ButtonBase>
  );
}
