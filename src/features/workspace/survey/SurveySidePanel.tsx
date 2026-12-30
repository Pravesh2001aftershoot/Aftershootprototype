/** Survey side panel: Key Faces of the active photo. Clicking a face aligns every photo to it. */
import { Box } from '@mui/material';
import { c, space } from '../../../design-system';
import { useCurrentPhoto } from '../../../app/store/selectors';
import { KeyFacesGrid } from '../panels/KeyFacesGrid';
import { clampView, FIT, useSurveyUi } from './useSurveyUi';

export function SurveySidePanel() {
  const photo = useCurrentPhoto();
  return (
    <Box sx={{ height: '100%', overflowY: 'auto', px: space(12), bgcolor: c('c-panel-surface') }}>
      <KeyFacesGrid
        photo={photo}
        defaultColumns={3}
        onFaceClick={(i) => {
          const s = useSurveyUi.getState();
          const f = photo?.faces[i];
          if (!f) return;
          if (s.face === i) return s.set({ face: null, shared: FIT, views: {} });
          const zoom = Math.max(150, Math.min(1600, (0.65 / Math.max(f.box.w, f.box.h / 1.5)) * 100));
          const sc = zoom / 100;
          const v = clampView({ zoom, x: -(f.box.x + f.box.w / 2 - 0.5) * sc, y: -(f.box.y + f.box.h / 2 - 0.5) * sc });
          s.set({ sync: true, shared: v, face: i });
        }}
      />
    </Box>
  );
}
