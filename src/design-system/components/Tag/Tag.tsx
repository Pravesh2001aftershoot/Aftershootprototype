import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, textStyle, t } from '../../tokens';
import { Icon, type IconName } from '../Icon/Icon';

export type TagTone = 'neutral' | 'success' | 'info' | 'warning' | 'count' | 'brand';

export interface TagProps {
  children?: ReactNode;
  tone?: TagTone;
  icon?: IconName;
  /** 16 compact · 20 default. */
  size?: 16 | 20;
  title?: string;
}

const tones: Record<TagTone, { bg: string; fg: string }> = {
  neutral: { bg: c('c-tag-surface'), fg: c('c-tag-type') },
  success: { bg: c('c-tag-success-surface'), fg: t('ui-type-white') },
  info: { bg: c('c-tag-info-surface'), fg: t('ui-type-white') },
  warning: { bg: c('c-tag-warning-surface'), fg: t('ui-type-0--inverse') },
  count: { bg: c('c-tag-count-surface'), fg: t('ui-type-1') },
  brand: { bg: `linear-gradient(90deg, ${t('ui-brand-gradient-start')}, ${t('ui-brand-gradient-end')})`, fg: t('ui-type-white') },
};

/** Small pill for status, counts ("144"), "New", "Beta", "Recommended". */
export function Tag({ children, tone = 'neutral', icon, size = 20, title }: TagProps) {
  const s = tones[tone];
  return (
    <Box
      component="span"
      title={title}
      sx={{
        display: 'inline-flex', alignItems: 'center', gap: space(4), height: size, px: space(size === 16 ? 4 : 6),
        borderRadius: radius(size === 16 ? 'sm' : 'md'), background: s.bg, color: s.fg,
        ...textStyle(size === 16 ? 'label-10m' : 'label-11m'), whiteSpace: 'nowrap', flexShrink: 0,
      }}
    >
      {icon && <Icon name={icon} size="s" filled />}
      {children}
    </Box>
  );
}
