import { Box, ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, t, textStyle } from '../../tokens';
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
        backgroundColor: selected ? c('c-tile-surface-selected') : t('ui-surface-2'),
        boxShadow: `inset 0 0 0 ${stroke(selected ? 4 : 2)} ${selected ? t('ui-edge-2') : t('ui-edge-6')}`,
        transition: 'background-color .2s, box-shadow .2s',
        '&:hover': { backgroundColor: c('c-tile-surface-selected') },
        '&:hover .ds-card-icon': { transform: 'scale(1.08)' },
        '&.Mui-disabled': { opacity: 0.5 },
      }}
    >
      {badge && <Box sx={{ position: 'absolute', top: space(8), right: space(8) }}>{badge}</Box>}
      {icon && (
        <Box className="ds-card-icon" sx={{ transition: 'transform .3s', color: t('ui-type-1'), display: 'flex' }}>
          <Icon name={icon} size="xl" filled={selected} />
        </Box>
      )}
      <Box sx={{ minWidth: 0, flex: row ? 1 : undefined }}>
        <Box
          sx={{
            ...textStyle('heading-13sb'),
            color: t('ui-type-0'),
            ...(brand ? { background: `linear-gradient(90deg, ${t('ui-brand-gradient-start')}, ${t('ui-brand-gradient-end')})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : {}),
          }}
        >
          {title}
        </Box>
        {description && <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-2'), mt: space(4) }}>{description}</Box>}
      </Box>
      {children}
    </ButtonBase>
  );
}
