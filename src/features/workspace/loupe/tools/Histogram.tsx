/** 104px RGB histogram. Curves are generated (not measured) and slide with Exposure / Contrast. */
import { Box, ButtonBase, Collapse } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { c, Icon, radius, space, t, textStyle } from '../../../../design-system';
import { metaFor, type Photo } from '../../../../app/data/photos';
import { hash } from '../../../../app/lib/hash';
import type { Edits } from '../../../../app/store/useWorkspaceStore';

const cssVar = (el: HTMLElement, name: string) => getComputedStyle(el).getPropertyValue(name).trim() || 'gray';

export function Histogram({ photo, edits }: { photo: Photo | undefined; edits: Edits | undefined }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(true);
  const exposure = typeof edits?.['edit:exposure'] === 'number' ? (edits['edit:exposure'] as number) : 0;
  const contrast = typeof edits?.['edit:contrast'] === 'number' ? (edits['edit:contrast'] as number) : 0;

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !photo) return;
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    const ctx = cv.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);
    // grid
    ctx.strokeStyle = cssVar(cv, '--ui-surface-1');
    ctx.lineWidth = 1;
    for (let i = 1; i < 12; i++) { ctx.beginPath(); ctx.moveTo((W / 12) * i, 0); ctx.lineTo((W / 12) * i, H); ctx.stroke(); }
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, (H / 5) * i); ctx.lineTo(W, (H / 5) * i); ctx.stroke(); }
    const seed = hash(photo.image);
    const shift = exposure / 250;
    const spread = 1 + contrast / 150;
    const channels: [string, number][] = [['--ui-color-red-500', 0], ['--ui-color-green-500', 1], ['--ui-color-blue-500', 2]];
    channels.forEach(([color, k]) => {
      const peaks = [0.25 + ((seed >> (k * 3)) % 20) / 100, 0.6 + ((seed >> (k * 5)) % 25) / 100];
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 2) {
        const v = x / W;
        const y = peaks.reduce((a, p, i) => a + Math.exp(-(((v - (p + shift - 0.5) * spread - 0.5) / (0.09 + i * 0.05)) ** 2)) * (i ? 0.6 : 0.9), 0);
        ctx.lineTo(x, H - Math.min(1, y) * H * 0.92);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = cssVar(cv, color);
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = cssVar(cv, color);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }, [photo, exposure, contrast, open]);

  const m = photo ? metaFor(photo) : null;
  return (
    <Box sx={{ borderBottom: `var(--ui-stroke-2) solid ${c('c-divider')}`, pb: space(8) }}>
      <ButtonBase onClick={() => setOpen(!open)} sx={{ width: '100%', height: 39, justifyContent: 'flex-start', gap: space(4), color: c('c-panel-section-title'), ...textStyle('subheading-11sb') }}>
        <Icon name="keyboard_arrow_down" size="md" style={{ transform: open ? 'none' : 'rotate(-90deg)', transition: 'transform .2s' }} />
        Histogram
      </ButtonBase>
      <Collapse in={open}>
        <Box sx={{ position: 'relative', height: 104, borderRadius: radius('md'), overflow: 'hidden', bgcolor: t('ui-surface-2') }}>
          <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} />
        </Box>
        {m && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: space(6), ...textStyle('body-12r'), color: t('ui-type-3') }}>
            <span>{m.iso}</span><span>{m.focal}</span><span>{m.aperture}</span><span>{m.shutter}</span>
          </Box>
        )}
      </Collapse>
    </Box>
  );
}
