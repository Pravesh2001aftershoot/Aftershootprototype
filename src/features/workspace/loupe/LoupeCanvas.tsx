/**
 * The Loupe canvas: one photo fitted to the area, with zoom/pan, edits as a CSS
 * filter, crop rotation, face boxes, crop overlay, rating-colour frame,
 * object-removal pins and the draggable info card.
 */
import { Box } from '@mui/material';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { c, ratingSurface, space, t, textStyle } from '../../../design-system';
import { cropStyle, editFilter } from '../../../app/lib/editFilter';
import { useCurrentPhoto, useRatingOf } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { PhotoContextMenu } from '../grid/PhotoContextMenu';
import { ImageInfoCard } from './ImageInfoCard';
import { useLoupeUi } from './useLoupeUi';

const MAX_SCALE = 16;
const RATIOS: Record<string, number> = { '1:1': 1, '4:5': 4 / 5, '2:3': 2 / 3, '3:2': 3 / 2, '16:9': 16 / 9, '5:7': 5 / 7 };

export function LoupeCanvas() {
  const photo = useCurrentPhoto();
  const tab = useWorkspaceStore((s) => s.tab);
  const tool = useWorkspaceStore((s) => s.loupeTool);
  const before = useWorkspaceStore((s) => s.before);
  const cullDone = useWorkspaceStore((s) => s.cull.status === 'complete');
  const storedEdits = useWorkspaceStore((s) => (photo ? s.edits[photo.id] : undefined));
  const draft = useLoupeUi((s) => s.draft);
  const ratingOf = useRatingOf();
  const { scale, pan, setZoom, setPan, publishFit, faceRequest, hoverFace, zoomedToFace, setZoomedToFace, dupPrefs, infoOpen, persistZoom } =
    useLoupeUi();

  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [nat, setNat] = useState({ w: 1600, h: 1067 });
  const [menu, setMenu] = useState<{ top: number; left: number } | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);

  const edits = useMemo(() => {
    if (!draft || !photo || draft.photoId !== photo.id) return storedEdits;
    return { ...(storedEdits ?? {}), [draft.key]: draft.value };
  }, [storedEdits, draft, photo]);
  const { rotation, ratio } = cropStyle(edits);
  const flip = edits?.['crop:flip'] === 1;

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad = tool === 'crop' ? 16 : 0;
  const fit = box.w && box.h ? Math.min((box.w - pad * 2) / nat.w, (box.h - pad * 2) / nat.h) : 1;
  const fill = box.w && box.h ? Math.max(box.w / nat.w, box.h / nat.h) : 1;
  useEffect(() => publishFit(fit, fill), [fit, fill, publishFit]);

  const s = scale ?? fit;
  const w = nat.w * s;
  const h = nat.h * s;

  const clamp = useCallback(
    (p: { x: number; y: number }, sc: number) => {
      const mx = Math.max(0, (nat.w * sc - box.w) / 2);
      const my = Math.max(0, (nat.h * sc - box.h) / 2);
      return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) };
    },
    [nat, box],
  );

  /** Zoom to `sc`, keeping the canvas point (cx, cy) (relative to centre) still. */
  const zoomAt = useCallback(
    (sc: number | null, cx = 0, cy = 0) => {
      if (sc === null) return setZoom(null);
      const next = Math.min(MAX_SCALE, Math.max(fit * 0.25, sc));
      const k = next / s;
      setZoom(next, clamp({ x: cx - (cx - pan.x) * k, y: cy - (cy - pan.y) * k }, next));
    },
    [fit, s, pan, setZoom, clamp],
  );

  // New photo: reset zoom unless Persist zoom (never after a face zoom).
  const prevId = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (prevId.current !== undefined && prevId.current !== photo?.id) {
      const keep = persistZoom[tab === 'cull' ? 'cull' : 'edit'] && zoomedToFace === null;
      const st = useLoupeUi.getState();
      if (keep && st.scale !== null) st.setZoom(st.scale, { x: 0, y: 0 });
      else st.setZoom(null);
    }
    prevId.current = photo?.id;
  }, [photo?.id, persistZoom, tab, zoomedToFace]);

  const zoomToFace = useCallback(
    (i: number) => {
      const f = photo?.faces[i];
      if (!f) return;
      if (zoomedToFace === i) {
        setZoom(null);
        return;
      }
      const target = Math.min(MAX_SCALE, Math.max(fit * 1.5, (0.65 * Math.min(box.w, box.h)) / (Math.max(f.box.w, f.box.h) * nat.w)));
      const fx = (f.box.x + f.box.w / 2 - 0.5) * nat.w * target;
      const fy = (f.box.y + f.box.h / 2 - 0.5) * nat.h * target;
      setZoom(target, clamp({ x: -fx, y: -fy }, target));
      setZoomedToFace(i);
    },
    [photo, zoomedToFace, fit, box, nat, setZoom, setZoomedToFace, clamp],
  );

  useEffect(() => {
    if (faceRequest) zoomToFace(faceRequest.index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [faceRequest]);

  // View-local keys: Space zoom toggle, ⌥←/→ faces.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || document.querySelector('[role="dialog"]')) return;
      if (e.code === 'Space' && tool !== 'masking' && tool !== 'objectRemoval') {
        e.preventDefault();
        e.stopPropagation();
        zoomAt(scale === null ? useLoupeUi.getState().lastScale || 1 : null);
      } else if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && photo?.faces.length) {
        e.preventDefault();
        e.stopPropagation();
        const n = photo.faces.length;
        const cur = zoomedToFace ?? (e.key === 'ArrowRight' ? -1 : 0);
        zoomToFace((cur + (e.key === 'ArrowRight' ? 1 : -1) + n) % n);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [tool, scale, zoomAt, photo, zoomedToFace, zoomToFace]);

  const local = (e: { clientX: number; clientY: number }) => {
    const r = wrap.current!.getBoundingClientRect();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  };

  const clickZoomOff = tool === 'crop' || tool === 'masking' || tool === 'objectRemoval';

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    if (scale !== null) setPan(clamp({ x: d.px + dx, y: d.py + dy }, s));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved) return;
    if (tool === 'objectRemoval' && photo) {
      // Drop a manual patch pin at the clicked point (photo coordinates 0–1).
      const p = local(e);
      const px = (p.x - pan.x) / w + 0.5;
      const py = (p.y - pan.y) / h + 0.5;
      if (px < 0 || px > 1 || py < 0 || py > 1) return;
      const n = Object.keys(edits ?? {}).filter((k) => k.startsWith('removal:patch:')).length + 1;
      useWorkspaceStore.getState().setEdit([photo.id], `removal:patch:${n}`, `${px.toFixed(3)},${py.toFixed(3)}`, 'Object Removal : Patch');
      return;
    }
    if (clickZoomOff) return;
    if (scale === null) {
      if (fit >= 1) return;
      const p = local(e);
      zoomAt(1, p.x, p.y);
    } else zoomAt(null);
  };

  const onWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.altKey) {
      const p = local(e);
      zoomAt(s * Math.exp(-e.deltaY / 300), p.x, p.y);
      return;
    }
    if (scale !== null) setPan(clamp({ x: pan.x - (e.shiftKey ? e.deltaY : e.deltaX), y: pan.y - (e.shiftKey ? 0 : e.deltaY) }, s));
  };

  if (!photo) return <Box ref={wrap} sx={{ flex: 1, bgcolor: c('c-canvas-surface') }} />;

  const rating = ratingOf(photo);
  const showFrame = tab === 'cull' && cullDone && rating > 0 && dupPrefs.colorBorder;
  const showFaces = tool === 'aiCulling';
  const left = (box.w - w) / 2 + pan.x;
  const top = (box.h - h) / 2 + pan.y;
  const patches = Object.entries(edits ?? {}).filter(([k]) => k.startsWith('removal:patch:'));

  // Crop frame: largest box of the chosen ratio inside the photo.
  let crop: { x: number; y: number; w: number; h: number } | null = null;
  if (tool === 'crop') {
    const r = RATIOS[ratio] ?? w / h;
    const cw = Math.min(w, h * r);
    const ch = cw / r;
    crop = { x: left + (w - cw) / 2, y: top + (h - ch) / 2, w: cw, h: ch };
  }

  return (
    <Box
      ref={wrap}
      data-loupe-canvas
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onWheel={onWheel}
      onContextMenu={(e) => {
        e.preventDefault();
        setMenu({ top: e.clientY, left: e.clientX });
      }}
      sx={{
        position: 'relative',
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
        bgcolor: c('c-canvas-surface'),
        touchAction: scale === null ? 'auto' : 'none',
        cursor: tool === 'objectRemoval' ? 'crosshair' : clickZoomOff ? 'default' : scale === null ? (fit < 1 ? 'zoom-in' : 'default') : drag.current?.moved ? 'grabbing' : 'grab',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          left,
          top,
          width: w,
          height: h,
          transition: drag.current ? 'none' : 'left .16s ease, top .16s ease, width .16s ease, height .16s ease',
        }}
      >
        <img
          key={photo.id}
          src={photo.src}
          alt={photo.name}
          draggable={false}
          onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth || 1600, h: e.currentTarget.naturalHeight || 1067 })}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            userSelect: 'none',
            filter: before ? undefined : editFilter(edits),
            transform: before ? undefined : `rotate(${rotation}deg) scaleX(${flip ? -1 : 1})`,
            transition: 'filter .1s linear',
          }}
        />
        {showFrame && (
          <Box sx={{ position: 'absolute', inset: -5, border: `5px solid ${ratingSurface(rating)}`, pointerEvents: 'none' }} />
        )}
        {showFaces &&
          photo.faces.map((f, i) => (
            <Box
              key={i}
              role="button"
              aria-label={`Zoom to face ${i + 1}`}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => {
                e.stopPropagation();
                zoomToFace(i);
              }}
              onMouseEnter={() => useLoupeUi.getState().setHoverFace(i)}
              onMouseLeave={() => useLoupeUi.getState().setHoverFace(null)}
              sx={{
                position: 'absolute',
                left: `${f.box.x * 100}%`,
                top: `${f.box.y * 100}%`,
                width: `${f.box.w * 100}%`,
                height: `${f.box.h * 100}%`,
                border: `var(--ui-stroke-4) solid ${hoverFace === i || zoomedToFace === i ? t('ui-edge-1') : 'transparent'}`,
                borderRadius: 'var(--ui-rounded-sm)',
                cursor: 'zoom-in',
                '&:hover': { borderColor: t('ui-edge-1') },
              }}
            />
          ))}
        {patches.map(([k, v]) => {
          const [px, py] = String(v).split(',').map(Number);
          return (
            <Box
              key={k}
              title="Removed object"
              sx={{
                position: 'absolute', left: `${px * 100}%`, top: `${py * 100}%`, width: 28, height: 28, ml: '-14px', mt: '-14px',
                borderRadius: '50%', border: `2px dashed ${t('ui-type-white')}`, bgcolor: t('ui-surface-transparent--overlay3'), pointerEvents: 'none',
              }}
            />
          );
        })}
      </Box>

      {crop && (
        <Box
          sx={{
            position: 'absolute', left: crop.x, top: crop.y, width: crop.w, height: crop.h, pointerEvents: 'none',
            border: `var(--ui-stroke-4) solid ${t('ui-edge-0')}`,
            boxShadow: `0 0 0 9999px ${t('ui-surface-transparent--overlay0')}`,
            backgroundImage: `linear-gradient(to right, transparent calc(33.33% - .5px), ${t('ui-surface-transparent--overlay1')} 33.33%, transparent calc(33.33% + .5px), transparent calc(66.66% - .5px), ${t('ui-surface-transparent--overlay1')} 66.66%, transparent calc(66.66% + .5px)), linear-gradient(to bottom, transparent calc(33.33% - .5px), ${t('ui-surface-transparent--overlay1')} 33.33%, transparent calc(33.33% + .5px), transparent calc(66.66% - .5px), ${t('ui-surface-transparent--overlay1')} 66.66%, transparent calc(66.66% + .5px))`,
          }}
        >
          {(['tl', 'tr', 'bl', 'br'] as const).map((k) => (
            <Box
              key={k}
              sx={{
                position: 'absolute', width: 14, height: 14,
                borderColor: t('ui-edge-0'), borderStyle: 'solid', borderWidth: 0,
                ...(k[0] === 't' ? { top: -3, borderTopWidth: 3 } : { bottom: -3, borderBottomWidth: 3 }),
                ...(k[1] === 'l' ? { left: -3, borderLeftWidth: 3 } : { right: -3, borderRightWidth: 3 }),
              }}
            />
          ))}
        </Box>
      )}

      {before && (
        <Box sx={{ position: 'absolute', top: space(12), left: '50%', transform: 'translateX(-50%)', px: space(10), py: space(4), borderRadius: 'var(--ui-rounded-full)', bgcolor: t('ui-surface-transparent--overlay0'), color: t('ui-type-1'), ...textStyle('label-12m'), pointerEvents: 'none' }}>
          Before
        </Box>
      )}

      {infoOpen && <ImageInfoCard photo={photo} bounds={box} />}

      <PhotoContextMenu position={menu} photoIds={[photo.id]} surface="loupe" onClose={() => setMenu(null)} />
    </Box>
  );
}
