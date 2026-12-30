import { Box } from '@mui/material';
import { useMemo, useState } from 'react';
import {
  IconButton, PanelSection, radius, RatingChip, SegmentedTabs, space, stroke, t, textStyle,
} from '../../../design-system';
import { useCurrentPhoto, useRatingOf, useStackOf } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';

type Layout = 'grid' | 'large' | 'list';

/** The current image's duplicate set. Tile clicks outline locally only (as in the original). */
export function DuplicatesPanel() {
  const photo = useCurrentPhoto();
  const stack = useStackOf(photo);
  const ratingOf = useRatingOf();
  const flagged = useWorkspaceStore((s) => s.flagged);
  const toggleFlag = useWorkspaceStore((s) => s.toggleFlag);
  const [sort, setSort] = useState(false);
  const [compare, setCompare] = useState(false);
  const [layout, setLayout] = useState<Layout>('grid');
  const [picked, setPicked] = useState<number | null>(null);

  const items = useMemo(
    () => (sort ? [...stack].sort((a, b) => ratingOf(b) - ratingOf(a) || a.dup - b.dup) : stack),
    [stack, sort, ratingOf],
  );

  return (
    <PanelSection
      title={`Duplicates (${stack.length})`}
      last
      actions={
        <>
          <IconButton icon="sort-ascending" label="Sort by rating" selected={sort} onClick={() => setSort((x) => !x)} />
          <IconButton icon="square-split-horizontal" label="Compare" selected={compare} onClick={() => setCompare((x) => !x)} />
          <SegmentedTabs<Layout>
            variant="icon"
            size={24}
            value={layout}
            onChange={setLayout}
            options={[
              { value: 'grid', icon: 'squares-four', tooltip: 'Grid' },
              { value: 'large', icon: 'rows', tooltip: 'Large thumbnails' },
              { value: 'list', icon: 'list-bullets', tooltip: 'List' },
            ]}
          />
        </>
      }
    >
      <Box sx={{ display: 'grid', gridTemplateColumns: layout === 'grid' ? '1fr 1fr' : '1fr', gap: space(6) }}>
        {items.map((p) => {
          const sel = picked === p.id;
          const list = layout === 'list';
          return (
            <Box
              key={p.id}
              role="button"
              tabIndex={0}
              aria-pressed={sel}
              onClick={() => setPicked(p.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setPicked(p.id)}
              sx={{ cursor: 'pointer',
                display: 'flex', flexDirection: list ? 'row' : 'column', alignItems: list ? 'center' : 'stretch', gap: space(6), p: space(6),
                borderRadius: radius('lg'), bgcolor: sel ? t('ui-surface-3') : t('ui-surface-transparent--overlay2'),
                boxShadow: `inset 0 0 0 ${stroke(2)} ${sel ? t('ui-edge-1') : 'transparent'}`, textAlign: 'left',
              }}
            >
              <Box sx={{ width: list ? 48 : '100%', aspectRatio: '1.5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <img src={p.thumb} alt={p.name} loading="lazy" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: space(4), flex: list ? 1 : undefined, minWidth: 0 }}>
                <Box sx={{ flex: 1, minWidth: 0, ...textStyle('body-12r'), fontSize: 11, color: t('ui-type-2'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.name}
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: space(4) }}>
                <RatingChip value={ratingOf(p)} />
                <Box onClick={(e) => e.stopPropagation()}>
                  <IconButton icon="flag" label={flagged[p.id] ? 'Unflag' : 'Flag'} selected={!!flagged[p.id]} onClick={() => toggleFlag([p.id])} />
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </PanelSection>
  );
}
