/** One photo in Survey: 3:2 frame with zoom/pan, flag badge, hide button, name (drag handle), rating and flag. */
import { Box } from '@mui/material';
import { memo, useRef, useState } from 'react';
import { c, Icon, IconButton, RatingChip, space, t, textStyle } from '../../../design-system';
import type { Photo } from '../../../app/data/photos';
import { AR, CLICK_ZOOM, UNDER_H } from './surveyLayout';
import { clampView, FIT, type CellView } from './useSurveyUi';

export interface SurveyCellProps {
  photo: Photo;
  active: boolean;
  view: CellView;
  imgW: number;
  height: number;
  rating: 0 | 1 | 2 | 3 | 4 | 5;
  flagged: boolean;
  canHide: boolean;
  dropTarget: boolean;
  faceIndex: number | null;
  onActivate: () => void;
  onView: (v: CellView) => void;
  onHide: () => void;
  onRate: (r: 0 | 1 | 2 | 3 | 4 | 5) => void;
  onFlag: () => void;
  onOpenLoupe: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onDragStart: () => void;
  onDragOver: () => void;
  onDrop: () => void;
  onFaceClick: (i: number) => void;
}

export const SurveyCell = memo(function SurveyCell(p: SurveyCellProps) {
  const [hover, setHover] = useState(false);
  const [dragging, setDragging] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; v: CellView; moved: boolean } | null>(null);
  const imgW = Math.max(40, p.imgW);
  const imgH = imgW / AR;
  const { view } = p;
  const face = p.faceIndex !== null ? p.photo.faces[p.faceIndex] : undefined;

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, v: view, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !p.active || view.zoom <= 100) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 3) return;
    d.moved = true;
    const s = view.zoom / 100;
    p.onView(clampView({ zoom: view.zoom, x: d.v.x + dx / (imgW * s) * s, y: d.v.y + dy / (imgH * s) * s }));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved) return;
    if (e.metaKey || e.ctrlKey) return p.canHide && p.onHide();
    if (!p.active) return p.onActivate();
    if (view.zoom > 100) return p.onView(FIT);
    const r = frame.current!.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width - 0.5;
    const fy = (e.clientY - r.top) / r.height - 0.5;
    const s = CLICK_ZOOM / 100;
    p.onView(clampView({ zoom: CLICK_ZOOM, x: -fx * (s - 1) * 1, y: -fy * (s - 1) }));
  };

  return (
    <Box
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onDragOver={(e) => {
        e.preventDefault();
        p.onDragOver();
      }}
      onDrop={(e) => {
        e.preventDefault();
        p.onDrop();
      }}
      onContextMenu={p.onContextMenu}
      sx={{
        height: p.height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: '4px',
        bgcolor: p.dropTarget ? t('ui-surface-transparent--overlay2') : 'transparent', opacity: dragging ? 0.4 : 1, minWidth: 0,
      }}
    >
      <Box sx={{ width: imgW + 4, border: `2px solid ${p.active ? t('ui-edge-0') : hover ? t('ui-edge-6') : 'transparent'}`, borderRadius: 'var(--ui-rounded-xs)' }}>
        <Box
          ref={frame}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onDoubleClick={p.onOpenLoupe}
          onWheel={(e) => {
            if (!(e.ctrlKey || e.altKey)) {
              if (view.zoom > 100) {
                e.stopPropagation();
                p.onView(clampView({ ...view, x: view.x - e.deltaX / imgW, y: view.y - e.deltaY / imgH }));
              }
              return;
            }
            p.onActivate();
            p.onView(clampView({ ...view, zoom: Math.min(400, view.zoom * Math.exp(-e.deltaY / 300)) }));
          }}
          sx={{
            position: 'relative', width: imgW, height: imgH, overflow: 'hidden', bgcolor: c('c-canvas-surface'),
            cursor: !p.active ? 'pointer' : view.zoom > 100 ? 'grab' : 'zoom-in', touchAction: view.zoom > 100 ? 'none' : 'auto',
          }}
        >
          <Box
            sx={{
              position: 'absolute', inset: 0,
              transform: `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.zoom / 100})`,
              transition: drag.current?.moved ? 'none' : 'transform .12s ease-out',
            }}
          >
            <img src={p.photo.src} alt={p.photo.name} draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', userSelect: 'none' }} />
            {p.photo.faces.map((f, i) => (
              <Box
                key={i}
                role="button"
                aria-label={`Align to face ${i + 1}`}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  p.onFaceClick(i);
                }}
                sx={{
                  position: 'absolute', left: `${f.box.x * 100}%`, top: `${f.box.y * 100}%`, width: `${f.box.w * 100}%`, height: `${f.box.h * 100}%`,
                  border: '1.5px solid transparent', borderRadius: '2px', cursor: 'zoom-in', '&:hover': { borderColor: t('ui-edge-1') },
                }}
              />
            ))}
          </Box>
          <Box sx={{ position: 'absolute', top: 6, left: 6, display: 'flex', gap: '4px' }}>
            {p.flagged && (
              <Box sx={{ width: 20, height: 20, borderRadius: '4px', bgcolor: t('ui-surface-transparent--overlay0'), display: 'flex', alignItems: 'center', justifyContent: 'center', color: t('ui-type-0') }}>
                <Icon name="flag" size="sm" filled />
              </Box>
            )}
            {face && (
              <Box sx={{ height: 20, px: '4px', borderRadius: '4px', bgcolor: t('ui-surface-transparent--overlay0'), display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Icon name={face.eyesOpen ? 'visibility' : 'visibility_off'} size="sm" filled color={face.eyesOpen ? t('ui-type-accent--default--success') : t('ui-type-accent--default--warning')} />
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: face.focus === 'sharp' ? t('ui-type-accent--default--success') : face.focus === 'soft' ? t('ui-type-accent--default--warning') : t('ui-type-accent--default--error') }} />
              </Box>
            )}
          </Box>
          {p.canHide && hover && (
            <Box sx={{ position: 'absolute', top: 4, right: 4 }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
              <IconButton icon="visibility_off" label="Hide from view" shortcut="⌘ Click" onClick={p.onHide} sx={{ bgcolor: t('ui-surface-transparent--overlay0') }} />
            </Box>
          )}
        </Box>
        <Box sx={{ height: UNDER_H, display: 'flex', alignItems: 'center', gap: space(6), px: space(6) }}>
          <Box
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move';
              setDragging(true);
              p.onDragStart();
            }}
            onDragEnd={() => setDragging(false)}
            title="Drag to reorder"
            sx={{ flex: 1, minWidth: 0, ...textStyle('body-12r'), color: p.active ? t('ui-type-1') : t('ui-type-3'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'grab' }}
          >
            {p.photo.name}
          </Box>
          <RatingChip value={p.rating} onChange={p.onRate} />
          <IconButton icon="flag" label={p.flagged ? 'Unflag' : 'Flag'} shortcut="D" selected={p.flagged} onClick={p.onFlag} size={20} iconSize="sm" />
        </Box>
      </Box>
    </Box>
  );
});
