import { Box, ButtonBase } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import {
  EmptyState, Icon, IconButton, Menu, MenuItem, p, PanelSection, radius, Slider, space, stroke, Switch, t, textStyle, Tooltip,
} from '../../../design-system';
import type { FaceInfo, Photo } from '../../../app/data/photos';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import type { KeyFacesGridProps } from '../contracts';
import { personName } from './people';

const FOCUS = {
  sharp: { color: p('ui-color-green-500'), dots: 3, label: 'Sharp' },
  soft: { color: p('ui-color-yellow-500'), dots: 2, label: 'Slightly soft' },
  out: { color: p('ui-color-red-500'), dots: 1, label: 'Out of focus' },
} as const;

/** Square crop around a face box, drawn by positioning the photo inside an overflow-hidden square. */
function FaceCrop({ photo, face }: { photo: Photo; face: FaceInfo }) {
  const aspect = photo.portrait ? 2 / 3 : 1.5;
  const regionW = Math.min(face.box.w * 2.2, 0.9);
  const regionH = regionW * aspect;
  const cx = face.box.x + face.box.w / 2;
  const cy = face.box.y + face.box.h / 2;
  return (
    <img
      src={photo.thumb}
      alt=""
      draggable={false}
      style={{
        position: 'absolute',
        width: `${100 / regionW}%`,
        left: `${(-(cx - regionW / 2) / regionW) * 100}%`,
        top: `${(-(cy - regionH / 2) / regionH) * 100}%`,
        maxWidth: 'none',
      }}
    />
  );
}

/** Faces in the current photo with eye and focus scores. */
export function KeyFacesGrid({ photo, onFaceClick, onFaceHover, defaultColumns = 3 }: KeyFacesGridProps) {
  const [cols, setCols] = useState(defaultColumns);
  const [scores, setScores] = useState(true);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [onImage, setOnImage] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const setView = useWorkspaceStore((s) => s.setView);
  const select = useWorkspaceStore((s) => s.select);

  // Brief shimmer while "detection" loads for a new picture.
  const pictureKey = photo ? `${photo.image}` : '';
  useEffect(() => {
    setLoading(true);
    const id = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(id);
  }, [pictureKey]);

  const faces = photo?.faces ?? [];
  const click = (i: number) => {
    if (onFaceClick) return onFaceClick(i);
    if (photo) select(photo.id);
    setView('loupe');
  };

  return (
    <PanelSection
      title={loading ? 'Key Faces' : `Key Faces (${faces.length})`}
      actions={
        <>
          <Box sx={{ width: 64, display: 'flex', alignItems: 'center' }}>
            <Slider value={6 - cols} min={1} max={5} step={1} onChange={(v) => setCols(6 - v)} aria-label="Face size" />
          </Box>
          <Tooltip title="Key face scores">
            <span><Switch checked={scores} onChange={setScores} ariaLabel="Key face scores" /></span>
          </Tooltip>
          <IconButton ref={menuRef} icon="keyboard_arrow_down" label="Key face options" onClick={() => setMenuOpen(true)} />
          <Menu open={menuOpen} anchorEl={menuRef.current} onClose={() => setMenuOpen(false)} width={220}>
            <MenuItem label="Show Scores on Image" checkable checked={onImage} onClick={() => setOnImage((x) => !x)} />
          </Menu>
        </>
      }
    >
      {loading ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: space(6) }}>
          {[0, 1].map((i) => (
            <Box key={i} sx={{ aspectRatio: '1', borderRadius: radius('lg'), bgcolor: t('ui-surface-3'), animation: 'ds-shimmer 1.2s ease-in-out infinite' }} />
          ))}
        </Box>
      ) : !photo || faces.length === 0 ? (
        <EmptyState icon="face" title="No Faces Found" />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: space(6) }}>
          {faces.map((f, i) => {
            const focus = FOCUS[f.focus];
            return (
              <ButtonBase
                key={i}
                aria-label={`Zoom to ${personName(f.person)}`}
                onClick={() => click(i)}
                onMouseEnter={() => onFaceHover?.(i)}
                onMouseLeave={() => onFaceHover?.(null)}
                sx={{
                  position: 'relative', aspectRatio: '1', overflow: 'hidden', borderRadius: radius('lg'), bgcolor: t('ui-surface-3'),
                  boxShadow: `inset 0 0 0 ${stroke(2)} ${t('ui-edge-6')}`,
                  '&:hover': { boxShadow: `inset 0 0 0 ${stroke(4)} ${t('ui-edge-1')}` },
                }}
              >
                <FaceCrop photo={photo} face={f} />
                {scores && (
                  <Box sx={{ position: 'absolute', left: space(4), bottom: space(4), display: 'flex', gap: space(4) }}>
                    <Tooltip title={f.eyesOpen ? 'Eyes open' : 'Eyes closed'}>
                      <Box sx={{ display: 'flex', alignItems: 'center', px: '3px', height: 16, borderRadius: radius('sm'), bgcolor: 'var(--c-tag-count-surface)' }}>
                        <Icon name={f.eyesOpen ? 'visibility' : 'visibility_off'} size="sm" filled color={f.eyesOpen ? p('ui-color-green-500') : p('ui-color-red-500')} />
                      </Box>
                    </Tooltip>
                    <Tooltip title={focus.label}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px', px: '4px', height: 16, borderRadius: radius('sm'), bgcolor: 'var(--c-tag-count-surface)' }}>
                        {[0, 1, 2].map((d) => (
                          <Box key={d} sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: d < focus.dots ? focus.color : t('ui-type-4') }} />
                        ))}
                      </Box>
                    </Tooltip>
                  </Box>
                )}
                {cols <= 2 && (
                  <Box sx={{ position: 'absolute', right: space(6), bottom: space(4), ...textStyle('label-10m'), color: t('ui-type-white'), textShadow: '0 1px 2px rgba(0,0,0,.6)' }}>
                    {personName(f.person)}
                  </Box>
                )}
              </ButtonBase>
            );
          })}
        </Box>
      )}
    </PanelSection>
  );
}
