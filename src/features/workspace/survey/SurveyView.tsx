/**
 * Survey (compare) view — CULL tab only, after a cull. Starts with the current photo's
 * duplicate stack; photos can be added, removed, reordered, zoomed (synced or not) and rated.
 * Active photo === workspace currentId, so global 1–5 / D act on it.
 */
import { Box, ButtonBase, useMediaQuery, useTheme } from '@mui/material';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { c, Icon, IconButton, Slider, space, t, textStyle, type Rating } from '../../../design-system';
import type { Photo } from '../../../app/data/photos';
import { useAppStore } from '../../../app/store/useAppStore';
import { useCurrentPhoto, useRatingOf, useVisiblePhotos } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { PhotoContextMenu } from '../grid/PhotoContextMenu';
import { Filmstrip } from '../loupe/Filmstrip';
import { keysBlocked } from '../loupe/useLoupeUi';
import { ZoomControl } from '../loupe/ZoomControl';
import { SurveyCell } from './SurveyCell';
import { GAP, layout, MAX_ZOOM } from './surveyLayout';
import { clampView, FIT, useSurveyUi } from './useSurveyUi';

const TOAST_MS = 6000;

export function SurveyView() {
  const theme = useTheme();
  const narrow = useMediaQuery(theme.breakpoints.down('md'));
  const xs = useMediaQuery(theme.breakpoints.down('sm'));
  const current = useCurrentPhoto();
  const photos = useWorkspaceStore((s) => s.photos);
  const byId = useWorkspaceStore((s) => s.byId);
  const flaggedMap = useWorkspaceStore((s) => s.flagged);
  const { select, setRating, toggleFlag, setView: setWsView } = useWorkspaceStore.getState();
  const ratingOf = useRatingOf();
  const { tiles } = useVisiblePhotos();
  const ui = useSurveyUi();
  const { members, photosInView, sync, cycle } = ui;

  const stackIds = useCallback((image: number) => photos.filter((p) => p.image === image).map((p) => p.id), [photos]);

  // Initialise with the current photo's stack.
  useEffect(() => {
    const cur = useWorkspaceStore.getState().byId.get(useWorkspaceStore.getState().currentId);
    if (cur) useSurveyUi.getState().setMembers(stackIds(cur.image));
    return () => useSurveyUi.setState({ members: [], shared: FIT, views: {}, face: null, preview: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the active photo inside the set (e.g. after global navigation moved currentId).
  useEffect(() => {
    if (!current || !members.length || members.includes(current.id)) return;
    useSurveyUi.getState().setMembers(stackIds(current.image));
    useSurveyUi.getState().reset();
  }, [current, members, stackIds]);

  const memberPhotos = useMemo(() => members.map((id) => byId.get(id)).filter(Boolean) as Photo[], [members, byId]);
  const activeIdx = Math.max(0, members.indexOf(current?.id ?? -1));

  // Measure grid area.
  const area = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const L = size.w ? layout(size.w, size.h, photosInView, members.length, narrow ? 2 : Infinity) : null;

  useEffect(() => {
    area.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [current?.id]);

  // ── actions ───────────────────────────────────────────────────────────
  const activate = (id: number) => select(id, 'only');
  const removeToast = useRef<{ id: number; index: number; rating?: Rating; until: number } | null>(null);

  const undoRemoval = useCallback(() => {
    const r = removeToast.current;
    if (!r) return;
    removeToast.current = null;
    const m = [...useSurveyUi.getState().members];
    m.splice(Math.min(r.index, m.length), 0, r.id);
    useSurveyUi.getState().setMembers(m);
    if (r.rating !== undefined) useWorkspaceStore.getState().setRating([r.id], r.rating);
    select(r.id, 'only');
    useAppStore.getState().hideToast();
  }, [select]);

  const remove = useCallback(
    (id: number, opts: { clearRating?: boolean; toast?: boolean } = {}) => {
      const m = useSurveyUi.getState().members;
      const idx = m.indexOf(id);
      if (idx < 0) return;
      const photo = useWorkspaceStore.getState().byId.get(id);
      const prevRating = photo ? ratingOf(photo) : undefined;
      if (m.length <= 1) {
        if (opts.clearRating) setRating([id], 0);
        return;
      }
      const next = m.filter((x) => x !== id);
      useSurveyUi.getState().setMembers(next);
      if (useWorkspaceStore.getState().currentId === id) select(next[Math.min(idx, next.length - 1)], 'only');
      if (opts.clearRating) setRating([id], 0);
      if (opts.toast !== false && photo) {
        removeToast.current = { id, index: idx, rating: opts.clearRating ? prevRating : undefined, until: Date.now() + TOAST_MS };
        useAppStore.getState().showToast({ message: `Removed ${photo.name}`, actionLabel: 'Undo', actionShortcut: '⌘Z', onAction: undoRemoval });
      }
    },
    [ratingOf, select, setRating, undoRemoval],
  );

  const loadSet = useCallback(
    (image: number, activeId?: number) => {
      const ids = stackIds(image);
      if (!ids.length) return;
      useSurveyUi.getState().setMembers(ids);
      useSurveyUi.getState().reset();
      select(activeId ?? ids[0], 'only');
    },
    [stackIds, select],
  );

  const stepSet = useCallback(
    (dir: 1 | -1) => {
      if (!current) return;
      const i = tiles.findIndex((p) => p.image === current.image);
      const next = tiles[Math.max(0, Math.min(tiles.length - 1, (i < 0 ? 0 : i) + dir))];
      if (next && next.image !== current.image) loadSet(next.image);
    },
    [current, tiles, loadSet],
  );

  const addAdjacent = useCallback(
    (dir: 1 | -1) => {
      const m = useSurveyUi.getState().members.map((id) => byId.get(id)!).filter(Boolean);
      if (!m.length) return;
      const edge = dir === 1 ? Math.max(...m.map((p) => p.image)) : Math.min(...m.map((p) => p.image));
      const nextImage = edge + dir;
      const first = photos.find((p) => p.image === nextImage && p.dup === 0);
      if (!first) return;
      const ids = dir === 1 ? [...useSurveyUi.getState().members, first.id] : [first.id, ...useSurveyUi.getState().members];
      useSurveyUi.getState().setMembers(ids);
      select(first.id, 'only');
    },
    [byId, photos, select],
  );

  const applyFace = useCallback(
    (i: number) => {
      const s = useSurveyUi.getState();
      if (s.face === i) return s.set({ face: null, shared: FIT, views: {} });
      const zoomFor = (p: Photo | undefined) => {
        const f = p?.faces[i];
        if (!f) return null;
        const zoom = Math.max(150, Math.min(1600, (0.65 / Math.max(f.box.w, f.box.h * (1 / 1.5))) * 100));
        const sc = zoom / 100;
        return clampView({ zoom, x: -(f.box.x + f.box.w / 2 - 0.5) * sc, y: -(f.box.y + f.box.h / 2 - 0.5) * sc });
      };
      const act = useWorkspaceStore.getState().byId.get(useWorkspaceStore.getState().currentId);
      if (s.sync) {
        const v = zoomFor(act);
        if (v) s.set({ shared: v, face: i });
      } else {
        const views: Record<number, ReturnType<typeof clampView>> = {};
        s.members.forEach((id) => {
          const v = zoomFor(byId.get(id));
          if (v) views[id] = v;
        });
        s.set({ views, face: i });
      }
    },
    [byId],
  );

  const setZoomPct = (z: number | null) => {
    const id = current?.id;
    if (id === undefined) return;
    if (z === null || z <= 100) {
      useSurveyUi.getState().set(sync ? { shared: FIT, face: null } : { views: { ...ui.views, [id]: FIT }, face: null });
      return;
    }
    const v = ui.viewOf(id);
    ui.setView(id, clampView({ ...v, zoom: Math.min(MAX_ZOOM, z) }));
  };

  // ── keys (capture phase, before the shell's global handler) ───────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (keysBlocked(e)) return;
      const s = useSurveyUi.getState();
      const ws = useWorkspaceStore.getState();
      const id = ws.currentId;
      const m = s.members;
      const i = m.indexOf(id);
      const consume = () => {
        e.preventDefault();
        e.stopPropagation();
      };
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey && removeToast.current && Date.now() < removeToast.current.until) {
        consume();
        return undoRemoval();
      }
      if (mod) return;
      switch (e.key) {
        case 'Tab':
          consume();
          if (m.length) select(m[(i + (e.shiftKey ? -1 : 1) + m.length) % m.length], 'only');
          return;
        case '.':
        case ',': {
          consume();
          const dir = e.key === '.' ? 1 : -1;
          if (s.cycle) select(m[(i + dir + m.length) % m.length], 'only');
          else stepSet(dir as 1 | -1);
          return;
        }
        case 'ArrowRight':
        case 'ArrowLeft': {
          if (e.altKey) {
            consume();
            const n = ws.byId.get(id)?.faces.length ?? 0;
            if (n) applyFace(((s.face ?? (e.key === 'ArrowRight' ? -1 : 0)) + (e.key === 'ArrowRight' ? 1 : -1) + n) % n);
            return;
          }
          consume();
          if (e.shiftKey) addAdjacent(e.key === 'ArrowRight' ? 1 : -1);
          else stepSet(e.key === 'ArrowRight' ? 1 : -1);
          return;
        }
        case '+':
        case '=':
        case '-':
        case '_': {
          consume();
          const v = s.viewOf(id);
          const z = e.key === '+' || e.key === '=' ? Math.min(MAX_ZOOM, v.zoom * 1.25) : v.zoom / 1.25;
          s.setView(id, clampView({ ...v, zoom: z }));
          return;
        }
        case 'a':
        case 'A':
          consume();
          setRating([id], 5);
          return;
        case 's':
        case 'S': {
          consume();
          const other = m.find((x) => x !== id && ws.byId.get(x) && ratingOf(ws.byId.get(x)!) === 5);
          const mine = ws.byId.get(id);
          if (!other || !mine) return setRating([id], 5);
          const old = ratingOf(mine);
          setRating([other], old === 5 ? 0 : old);
          setRating([id], 5);
          return;
        }
        case 'x':
        case 'X':
          consume();
          remove(id, { clearRating: true });
          return;
        case '0':
          consume();
          setRating([id], 0);
          remove(id, { toast: false });
          return;
        case ' ':
          consume();
          s.set({ preview: !s.preview });
          return;
        case 'Enter':
          consume();
          setWsView('loupe');
          return;
        case 'Escape':
          consume();
          if (s.preview) s.set({ preview: false });
          else if (s.face !== null) s.set({ face: null, shared: FIT, views: {} });
          else s.set({ shared: FIT, views: {} });
          return;
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [select, setRating, ratingOf, stepSet, addAdjacent, remove, undoRemoval, applyFace, setWsView]);

  // ── drag reorder ──────────────────────────────────────────────────────
  const dragId = useRef<number | null>(null);
  const [dropId, setDropId] = useState<number | null>(null);
  const drop = (target: number) => {
    const from = dragId.current;
    dragId.current = null;
    setDropId(null);
    if (from === null || from === target) return;
    const m = members.filter((x) => x !== from);
    m.splice(m.indexOf(target), 0, from);
    ui.setMembers(m);
  };

  const [menu, setMenu] = useState<{ pos: { top: number; left: number }; id: number } | null>(null);
  const activeView = current ? ui.viewOf(current.id) : FIT;

  return (
    <Box sx={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 1, minHeight: 0, position: 'relative' }}>
      <Box ref={area} sx={{ position: 'absolute', inset: 0, overflowY: 'auto', overflowX: 'hidden', bgcolor: c('c-canvas-surface'), scrollbarWidth: 'thin' }}>
        {L && (
          <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${L.cols}, 1fr)`, gap: `${GAP}px` }}>
            {memberPhotos.map((p) => (
              <Box key={p.id} data-active={p.id === current?.id}>
                <SurveyCell
                  photo={p}
                  active={p.id === current?.id}
                  view={ui.viewOf(p.id)}
                  imgW={L.imgW}
                  height={L.rowH}
                  rating={ratingOf(p)}
                  flagged={!!flaggedMap[p.id]}
                  canHide={members.length > 1}
                  dropTarget={dropId === p.id}
                  faceIndex={ui.face}
                  onActivate={() => activate(p.id)}
                  onView={(v) => {
                    activate(p.id);
                    ui.setView(p.id, v);
                  }}
                  onHide={() => remove(p.id)}
                  onRate={(r) => setRating([p.id], r)}
                  onFlag={() => toggleFlag([p.id])}
                  onOpenLoupe={() => {
                    activate(p.id);
                    setWsView('loupe');
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setMenu({ pos: { top: e.clientY, left: e.clientX }, id: p.id });
                  }}
                  onDragStart={() => (dragId.current = p.id)}
                  onDragOver={() => setDropId(p.id)}
                  onDrop={() => drop(p.id)}
                  onFaceClick={(i) => {
                    activate(p.id);
                    applyFace(i);
                  }}
                />
              </Box>
            ))}
          </Box>
        )}
      </Box>
        {ui.preview && current && (
          <Box sx={{ position: 'absolute', inset: 0, zIndex: 3, bgcolor: t('ui-surface-canvas'), display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ height: 30, display: 'flex', alignItems: 'center', gap: space(8), px: space(12), ...textStyle('label-12m'), color: t('ui-type-2') }}>
              <span>Preview</span>
              <Box component="span" sx={{ color: t('ui-type-1') }}>{current.name}</Box>
              <Box sx={{ flex: 1 }} />
              <IconButton icon="x" label="Close preview" onClick={() => ui.set({ preview: false })} />
            </Box>
            <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box
                component="img"
                src={current.src}
                alt={current.name}
                onClick={() => setZoomPct(activeView.zoom > 100 ? null : 200)}
                sx={{
                  maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', cursor: activeView.zoom > 100 ? 'zoom-out' : 'zoom-in',
                  transform: `translate(${activeView.x * 100}%, ${activeView.y * 100}%) scale(${activeView.zoom / 100})`, transition: 'transform .12s ease-out',
                }}
              />
            </Box>
          </Box>
        )}
      </Box>

      <Filmstrip
        isMarked={(p) => members.some((id) => byId.get(id)?.image === p.image)}
        onTileClick={(p, e) => {
          if (e.shiftKey) {
            const first = photos.find((x) => x.image === p.image && x.dup === 0) ?? p;
            const m = useSurveyUi.getState().members;
            if (m.includes(first.id)) {
              if (m.length > 1) remove(first.id, { toast: false });
            } else {
              ui.setMembers([...m, first.id]);
              select(first.id, 'only');
            }
          } else {
            loadSet(p.image, p.id);
          }
          return true;
        }}
      />

      {/* Bottom bar */}
      <Box
        sx={{
          height: 40, flexShrink: 0, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: space(8),
          px: space(12), bgcolor: c('c-appbar-surface'), borderTop: `var(--ui-stroke-2) solid ${c('c-divider')}`, ...textStyle('body-12r'), color: t('ui-type-2'),
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: space(6), whiteSpace: 'nowrap' }}>
          <Icon name="eye" size="m" />
          <span>{activeIdx + 1} / {members.length} Photos</span>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: space(6) }}>
          <IconButton icon="squares-four" label="More photos in view" onClick={() => ui.set({ photosInView: Math.min(8, photosInView + 1) })} />
          {!xs && (
            <Box sx={{ width: 88 }}>
              <Slider value={9 - photosInView} min={1} max={8} step={1} onChange={(v) => ui.set({ photosInView: 9 - v })} aria-label="Photos in view" />
            </Box>
          )}
          <IconButton icon="square" label="Fewer photos in view" onClick={() => ui.set({ photosInView: Math.max(1, photosInView - 1) })} />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: space(4) }}>
          {!xs && <IconButton icon="arrows-clockwise" label={`Cycle through duplicates: ${cycle ? 'on' : 'off'}`} selected={cycle} onClick={() => ui.set({ cycle: !cycle })} />}
          <IconButton
            icon="link"
            label={`Sync zoom: ${sync ? 'on' : 'off'}`}
            selected={sync}
            onClick={() => {
              const s = useSurveyUi.getState();
              if (sync) {
                const views: Record<number, typeof s.shared> = {};
                s.members.forEach((id) => (views[id] = s.shared));
                s.set({ sync: false, views });
              } else s.set({ sync: true, shared: current ? s.views[current.id] ?? FIT : FIT });
            }}
          />
          <ZoomControl
            compact={xs}
            percent={activeView.zoom > 100 ? activeView.zoom : null}
            fitPercent={100}
            onFit={() => setZoomPct(null)}
            onPreset={(z) => setZoomPct(z)}
            persist={false}
            onPersist={() => useAppStore.getState().showToast('Persist zoom applies to Loupe')}
          />
          {!xs && (
            <ButtonBase aria-label="Before / After" sx={{ color: t('ui-type-3'), borderRadius: 'var(--ui-rounded-md)', p: '4px' }}>
              <Icon name="square-split-horizontal" size="m" />
            </ButtonBase>
          )}
        </Box>
      </Box>

      <PhotoContextMenu position={menu?.pos ?? null} photoIds={menu ? [menu.id] : []} surface="survey" onClose={() => setMenu(null)} />
    </Box>
  );
}
