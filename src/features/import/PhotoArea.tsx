import { Box, ButtonBase } from '@mui/material';
import { useMemo } from 'react';
import { formatCaptureDate, formatCaptureTime, type ImportPhoto } from '../../app/data/mockImport';
import { shownPhotos, useImportStore, type Session } from '../../app/store/useImportStore';
import { Checkbox, EmptyState, Icon, PhotoTile, c, radius, space, stroke, t, textStyle } from '../../design-system';

interface Group {
  key: string;
  title: string | null;
  photos: ImportPhoto[];
}

export function useGroups(s: Session | null): { groups: Group[]; ordered: string[] } {
  return useMemo(() => {
    if (!s) return { groups: [], ordered: [] };
    const shown = shownPhotos(s);
    let groups: Group[];
    if (s.groupBy === 'source') {
      const srcs = [...s.sources.filter((x) => x.ingested), ...s.sources.filter((x) => !x.ingested)];
      groups = srcs
        .map((src) => ({ key: `src:${src.id}`, title: src.kind === 'card' ? `${src.name} / DCIM` : src.name, photos: shown.filter((p) => p.sourceId === src.id) }))
        .filter((g) => g.photos.length);
    } else if (s.groupBy === 'date') {
      const map = new Map<string, ImportPhoto[]>();
      shown.forEach((p) => {
        const k = formatCaptureDate(p.capturedAt);
        map.set(k, [...(map.get(k) ?? []), p]);
      });
      groups = [...map.entries()].map(([k, photos]) => ({ key: `date:${k}`, title: k, photos }));
    } else groups = [{ key: 'all', title: null, photos: shown }];
    return { groups, ordered: groups.flatMap((g) => g.photos.map((p) => p.id)) };
  }, [s]);
}

/** Photo area of the copy screen: grouped cards, list rows or grid tiles, with toggle + shift-range selection. */
export function PhotoArea() {
  const s = useImportStore((x) => x.session);
  const viewMode = useImportStore((x) => x.viewMode);
  const toggle = useImportStore((x) => x.togglePhoto);
  const setSelected = useImportStore((x) => x.setSelected);
  const toggleCollapsed = useImportStore((x) => x.toggleCollapsed);
  const { groups, ordered } = useGroups(s);
  if (!s) return null;

  const list = viewMode === 'list' && !s.isInPlace;
  if (!ordered.length) {
    const allIngested = s.sources.length > 0 && s.sources.every((x) => x.ingested);
    return s.sources.length === 0 ? (
      <EmptyState icon="folder_off" title="No Sources" body="Add a card or folder in the Source panel." />
    ) : allIngested ? (
      <EmptyState icon="verified" title="Everything Is Ingested" body="Add another card or folder in the Source panel." />
    ) : (
      <EmptyState icon="filter_alt_off" title="No Photos to Show" body="Check a folder in the Source panel, or turn on more file types, to see photos." />
    );
  }

  const onItem = (p: ImportPhoto, e: React.MouseEvent | React.KeyboardEvent) => toggle(p.id, e.shiftKey, ordered);
  const cols = s.isInPlace ? { xs: 2, sm: 3, lg: 4 } : { xs: 2, sm: 3 };
  const gridCols = Object.fromEntries(Object.entries(cols).map(([k, n]) => [k, `repeat(${n}, minmax(0, 1fr))`]));

  const body = (photos: ImportPhoto[]) =>
    list ? (
      <Box role="listbox" aria-multiselectable>
        {photos.map((p) => {
          const sel = s.selection.has(p.id);
          return (
            <Box
              key={p.id}
              role="option"
              aria-selected={sel}
              tabIndex={0}
              onClick={(e) => onItem(p, e)}
              onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), onItem(p, e))}
              sx={{
                display: 'grid', gridTemplateColumns: { xs: '24px 1fr 80px', sm: '24px 1fr 140px 80px' }, alignItems: 'center', height: 32, px: space(10), gap: space(8),
                ...textStyle('body-12r'), color: sel ? t('ui-type-1') : t('ui-type-3'), cursor: 'default', userSelect: 'none',
                '&:hover': { backgroundColor: t('ui-surface-transparent--overlay2') },
              }}
            >
              <Checkbox checked={sel} onChange={() => toggle(p.id, false, ordered)} ariaLabel={`Select ${p.name}`} />
              <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</Box>
              <Box component="span" sx={{ display: { xs: 'none', sm: 'block' } }}>{formatCaptureTime(p.capturedAt)}</Box>
              <Box component="span" sx={{ textAlign: 'right' }}>{p.sizeMb.toFixed(1)} MB</Box>
            </Box>
          );
        })}
      </Box>
    ) : (
      <Box role="grid" sx={{ display: 'grid', gridTemplateColumns: gridCols }}>
        {photos.map((p) => {
          const sel = s.selection.has(p.id);
          return (
            <Box key={p.id} tabIndex={0} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), onItem(p, e))}>
              <PhotoTile
                src={p.thumb}
                name={p.name}
                selection={sel ? 'selected' : 'none'}
                imgStyle={{ opacity: sel ? 1 : 0.55 }}
                headerEnd={<Checkbox checked={sel} onChange={() => toggle(p.id, false, ordered)} ariaLabel={`Select ${p.name}`} />}
                onClick={(e) => onItem(p, e)}
              />
            </Box>
          );
        })}
      </Box>
    );

  return (
    <Box sx={{ p: { xs: space(8), sm: space(12) }, display: 'flex', flexDirection: 'column', gap: space(12) }}>
      {groups.map((g) => {
        if (!g.title) return <Box key={g.key}>{body(g.photos)}</Box>;
        const collapsed = s.collapsed.includes(g.key);
        const sel = g.photos.filter((p) => s.selection.has(p.id)).length;
        return (
          <Box key={g.key} sx={{ border: `${stroke(2)} solid ${c('c-divider')}`, borderRadius: radius('lg'), overflow: 'hidden' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), height: 34, px: space(8), backgroundColor: t('ui-surface-1'), borderBottom: collapsed ? 'none' : `${stroke(2)} solid ${c('c-divider')}` }}>
              <ButtonBase aria-label={collapsed ? 'Expand group' : 'Collapse group'} aria-expanded={!collapsed} onClick={() => toggleCollapsed(g.key)} sx={{ color: t('ui-type-2'), borderRadius: radius('sm') }}>
                <Icon name="keyboard_arrow_down" size="md" style={{ transform: collapsed ? 'rotate(-90deg)' : 'none', transition: 'transform .15s' }} />
              </ButtonBase>
              <Checkbox checked={sel === g.photos.length} indeterminate={sel > 0 && sel < g.photos.length} onChange={(v) => setSelected(g.photos.map((p) => p.id), v)} ariaLabel={`Select all in ${g.title}`} />
              <Box sx={{ flex: 1, minWidth: 0, ...textStyle('label-12m'), color: t('ui-type-1'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.title}</Box>
              <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3'), whiteSpace: 'nowrap' }}>{sel} / {g.photos.length} photos</Box>
            </Box>
            {!collapsed && body(g.photos)}
          </Box>
        );
      })}
    </Box>
  );
}
