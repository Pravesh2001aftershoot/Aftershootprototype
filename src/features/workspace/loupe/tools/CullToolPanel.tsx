/** Loupe AI Culling panel: Key Faces of the current photo + its duplicate stack. */
import { Box, ButtonBase } from '@mui/material';
import { c, Icon, PanelSection, RatingChip, radius, space, t, textStyle } from '../../../../design-system';
import { useCurrentPhoto, useRatingOf, useStackOf } from '../../../../app/store/selectors';
import { useWorkspaceStore } from '../../../../app/store/useWorkspaceStore';
import { KeyFacesGrid } from '../../panels/KeyFacesGrid';
import { useLoupeUi } from '../useLoupeUi';

export function CullToolPanel({ onFaceClick }: { onFaceClick?: (i: number) => void }) {
  const photo = useCurrentPhoto();
  const stack = useStackOf(photo);
  const ratingOf = useRatingOf();
  const flagged = useWorkspaceStore((s) => s.flagged);
  const cullDone = useWorkspaceStore((s) => s.cull.status === 'complete');
  const { select, toggleFlag } = useWorkspaceStore.getState();
  return (
    <Box>
      {!cullDone && (
        <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3'), py: space(12) }}>Run AI Cull from the Grid to see key faces and duplicates.</Box>
      )}
      <KeyFacesGrid
        photo={photo}
        onFaceClick={onFaceClick ?? ((i) => useLoupeUi.getState().requestFace(i))}
        onFaceHover={(i) => useLoupeUi.getState().setHoverFace(i)}
      />
      {cullDone && (
        <PanelSection title={`Duplicates (${stack.length})`} last>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: space(6) }}>
            {stack.map((p) => (
              <ButtonBase
                key={p.id}
                onClick={() => select(p.id, 'only')}
                sx={{
                  flexDirection: 'column', alignItems: 'stretch', gap: space(4), p: space(4), borderRadius: radius('md'),
                  bgcolor: p.id === photo?.id ? c('c-tile-surface-selected') : 'transparent',
                  boxShadow: p.id === photo?.id ? `inset 0 0 0 1px ${c('c-tile-ring-current')}` : 'none',
                }}
              >
                <Box component="img" src={p.thumb} alt={p.name} sx={{ width: '100%', aspectRatio: '1.5', objectFit: 'contain', display: 'block' }} />
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <RatingChip value={ratingOf(p)} />
                  <Box
                    role="button"
                    aria-label={flagged[p.id] ? 'Unflag' : 'Flag'}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFlag([p.id]);
                    }}
                    sx={{ display: 'flex', color: flagged[p.id] ? t('ui-type-0') : t('ui-type-3') }}
                  >
                    <Icon name="flag" size="md" filled={!!flagged[p.id]} />
                  </Box>
                </Box>
              </ButtonBase>
            ))}
          </Box>
        </PanelSection>
      )}
    </Box>
  );
}
