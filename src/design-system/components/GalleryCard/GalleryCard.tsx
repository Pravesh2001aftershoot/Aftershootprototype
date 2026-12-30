import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { c, radius, space, stroke, textStyle } from '../../tokens';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';

export interface GalleryCardProps {
  header: ReactNode;
  message?: ReactNode;
  /** Preview photo URLs. The first three fill the mosaic (one large cover, two small). */
  photos: string[];
  /** Total photos in the Gallery. Drives the "+N" chip on the last tile. Defaults to `photos.length`. */
  count?: number;
  /** Gallery name, shown as a chip on the cover photo. */
  name?: ReactNode;
  /** Hyperlink CTA (with an arrow-out icon) under the text. Hidden when `onAction` is missing. */
  actionLabel?: string;
  onAction?: () => void;
}

const PREVIEW_HEIGHT = 96;

function Thumb({ src, chip, area }: { src?: string; chip?: ReactNode; area: string }) {
  return (
    <Box
      sx={{
        gridArea: area, position: 'relative', overflow: 'hidden', minWidth: 0, borderRadius: radius('sm'),
        backgroundColor: c('c-gallery-card-thumb-surface'), display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {src ? (
        <Box component="img" src={src} alt="" loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <Icon name="image" size="m" color={c('c-gallery-card-thumb-icon')} />
      )}
      {chip}
    </Box>
  );
}

function Chip({ children, placement }: { children: ReactNode; placement: 'cover' | 'more' }) {
  const more = placement === 'more';
  return (
    <Box
      sx={{
        position: 'absolute', ...(more ? { inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' } : { left: space(4), bottom: space(4), maxWidth: `calc(100% - ${space(8)})` }),
        backgroundColor: c('c-gallery-card-chip-surface'), color: c('c-gallery-card-chip-type'),
        ...textStyle(more ? '12-m' : '10-m'),
        ...(more ? {} : { px: space(4), py: space(2), borderRadius: radius('sm'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }),
      }}
    >
      {children}
    </Box>
  );
}

/** Promo card with a photo-mosaic preview of a Gallery, a header, a short message and one hyperlink CTA (prototype extension). */
export function GalleryCard({ header, message, photos, count = photos.length, name, actionLabel = 'Explore Gallery', onAction }: GalleryCardProps) {
  const [a, b, d] = photos;
  const extra = count - 3;
  return (
    <Box
      role="note"
      sx={{
        display: 'flex', flexDirection: 'column', gap: space(8), p: space(8), borderRadius: radius('md'),
        backgroundColor: c('c-gallery-card-surface'), border: `${stroke(2)} solid ${c('c-gallery-card-edge')}`,
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: 'grid', gridTemplateColumns: '2fr 1fr', gridTemplateRows: '1fr 1fr', gridTemplateAreas: '"a b" "a d"',
          gap: space(2), height: PREVIEW_HEIGHT,
        }}
      >
        <Thumb area="a" src={a} chip={name ? <Chip placement="cover">{name}</Chip> : undefined} />
        <Thumb area="b" src={b} />
        <Thumb area="d" src={d} chip={extra > 0 ? <Chip placement="more">+{extra}</Chip> : undefined} />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: space(4), minWidth: 0 }}>
        <Box sx={{ ...textStyle('12-m'), color: c('c-gallery-card-title') }}>{header}</Box>
        {message && <Box sx={{ ...textStyle('12-r'), color: c('c-gallery-card-body') }}>{message}</Box>}
        {onAction && (
          <Button variant="hyperlink" size="sm" suffixIcon="arrow-square-out" onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </Box>
    </Box>
  );
}
