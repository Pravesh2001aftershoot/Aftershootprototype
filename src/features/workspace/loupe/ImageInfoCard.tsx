import { Box } from '@mui/material';
import { useRef } from 'react';
import { Icon, IconButton, radius, space, t, textStyle } from '../../../design-system';
import { metaFor, type Photo } from '../../../app/data/photos';
import { useLoupeUi } from './useLoupeUi';

/** Draggable EXIF card over the canvas. Stays 12px inside the canvas. */
export function ImageInfoCard({ photo, bounds }: { photo: Photo; bounds: { w: number; h: number } }) {
  const pos = useLoupeUi((s) => s.infoPos);
  const setInfo = useLoupeUi((s) => s.setInfo);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const m = metaFor(photo);
  const clampPos = (x: number, y: number) => {
    const el = ref.current;
    const cw = el?.offsetWidth ?? 260;
    const ch = el?.offsetHeight ?? 110;
    return { x: Math.max(12, Math.min(bounds.w - cw - 12, x)), y: Math.max(12, Math.min(bounds.h - ch - 12, y)) };
  };
  return (
    <Box
      ref={ref}
      data-loupe-ui
      onPointerDown={(e) => {
        e.stopPropagation();
        drag.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (d) setInfo(true, clampPos(d.ox + e.clientX - d.x, d.oy + e.clientY - d.y));
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        drag.current = null;
      }}
      sx={{
        position: 'absolute', left: pos.x, top: pos.y, width: 260, maxWidth: 'calc(100% - 24px)',
        px: space(12), py: space(10), borderRadius: radius('lg'),
        bgcolor: t('ui-surface-transparent--overlay0'), backdropFilter: 'blur(6px)',
        color: t('ui-type-2'), ...textStyle('body-12r'), cursor: 'move', userSelect: 'none', zIndex: 2,
        display: 'flex', flexDirection: 'column', gap: space(4),
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(6), color: t('ui-type-0'), ...textStyle('label-13m') }}>
        <Box sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{photo.name}</Box>
        <Icon name="open_in_new" size="sm" color={t('ui-type-2')} />
        <span onPointerDown={(e) => e.stopPropagation()}>
          <IconButton icon="close" label="Close info" size={20} iconSize="sm" onClick={() => setInfo(false)} tooltip={false} />
        </span>
      </Box>
      <span>{m.shutter} • {m.aperture} • {m.iso} • {m.focal}</span>
      <span>{photo.camera}</span>
      <span>{photo.lens}</span>
      <span>{m.time} • {m.date} • {m.size} • {m.bytes}</span>
    </Box>
  );
}
