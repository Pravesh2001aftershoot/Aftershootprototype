import { Box, ButtonBase } from '@mui/material';
import { useMemo, useState, type ReactNode } from 'react';
import {
  Button, Checkbox, Icon, PanelSection, radius, ratingSurface, space, t, Tag, textStyle, Tooltip,
} from '../../../design-system';
import type { Verdict } from '../../../app/data/photos';
import { photoPasses } from '../../../app/store/filters';
import { usePhotoContext } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { AI_SELECTIONS, FOR_REVIEW, VERDICT_LABEL, VERDICT_RATING } from './cullLabels';

function Row({ children, onClick, active, indent }: { children: ReactNode; onClick?: () => void; active?: boolean; indent?: boolean }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex', alignItems: 'center', gap: space(8), minHeight: 28, pl: indent ? space(24) : space(4), pr: space(8),
        borderRadius: radius('md'), cursor: onClick ? 'pointer' : 'default', ...textStyle('12-r'),
        color: active ? t('ui-type-0') : t('ui-type-1'), bgcolor: active ? t('ui-surface-3') : 'transparent',
        '&:hover': { bgcolor: t('ui-surface-transparent--overlay2') },
      }}
    >
      {children}
    </Box>
  );
}

/** Cull Filters section of the AI Culling panel. Shares state with the CULL filter bar. */
export function CullFilterSidebar() {
  const filters = useWorkspaceStore((s) => s.filters.cull);
  const setFilters = useWorkspaceStore((s) => s.setFilters);
  const clearFilters = useWorkspaceStore((s) => s.clearFilters);
  const openModal = useWorkspaceStore((s) => s.openModal);
  const photos = useWorkspaceStore((s) => s.photos);
  const flagged = useWorkspaceStore((s) => s.flagged);
  const ctx = usePhotoContext();
  const [open, setOpen] = useState({ ai: true, review: false });

  // A duplicate stack counts once when Cull Filters are on.
  const counts = useMemo(() => {
    const out = {} as Record<Verdict, number>;
    for (const v of [...AI_SELECTIONS, ...FOR_REVIEW]) {
      out[v] = new Set(
        photos.filter((p) => p.verdict === v && photoPasses(p, { ...filters, cull: [v] }, ctx, { picked: true, ratings: true, tags: true })).map((p) => p.image),
      ).size;
    }
    return out;
  }, [photos, filters, ctx]);

  const parent = (group: Verdict[]) => {
    const on = group.filter((v) => filters.cull.includes(v)).length;
    return { all: on === group.length, some: on > 0 && on < group.length };
  };
  const toggleGroup = (group: Verdict[]) => {
    const { all } = parent(group);
    const rest = filters.cull.filter((v) => !group.includes(v));
    setFilters({ cull: all ? rest : [...rest, ...group] }, 'cull');
  };
  const toggleOne = (v: Verdict) =>
    setFilters({ cull: filters.cull.includes(v) ? filters.cull.filter((x) => x !== v) : [...filters.cull, v] }, 'cull');

  const group = (key: 'ai' | 'review', label: string, items: Verdict[], chip?: ReactNode) => {
    const st = parent(items);
    const total = items.reduce((n, v) => n + counts[v], 0);
    return (
      <>
        <Row onClick={() => toggleGroup(items)}>
          <ButtonBase
            aria-label={open[key] ? 'Collapse' : 'Expand'}
            onClick={(e) => {
              e.stopPropagation();
              setOpen((o) => ({ ...o, [key]: !o[key] }));
            }}
            sx={{ color: t('ui-type-2'), borderRadius: radius('sm') }}
          >
            <Icon name="caret-down" size="m" style={{ transform: open[key] ? 'none' : 'rotate(-90deg)', transition: 'transform .2s' }} />
          </ButtonBase>
          <Checkbox checked={st.all} indeterminate={st.some} onChange={() => toggleGroup(items)} ariaLabel={label} />
          <Box sx={{ flex: 1 }}>{label}</Box>
          {chip}
          <Box sx={{ color: t('ui-type-3') }}>{total}</Box>
        </Row>
        {open[key] &&
          items.map((v) => (
            <Row key={v} indent onClick={() => toggleOne(v)}>
              <Checkbox checked={filters.cull.includes(v)} onChange={() => toggleOne(v)} ariaLabel={VERDICT_LABEL[v]} />
              <Box sx={{ flex: 1 }}>{VERDICT_LABEL[v]}</Box>
              {v === 'highlights' ? (
                <Icon name="sparkle" size="s" filled color={t('ui-type-2')} />
              ) : (
                <Box sx={{ width: 10, height: 10, borderRadius: radius('xs'), bgcolor: ratingSurface(VERDICT_RATING[v]) }} />
              )}
              <Box sx={{ color: t('ui-type-3'), minWidth: 20, textAlign: 'right' }}>{counts[v]}</Box>
            </Row>
          ))}
      </>
    );
  };

  return (
    <PanelSection
      title="Cull Filters"
      adornment={
        <Tooltip title="AI groups photos into selections and photos to review">
          <span style={{ display: 'inline-flex', color: t('ui-type-3') }}><Icon name="info" size="s" /></span>
        </Tooltip>
      }
      actions={<Button variant="text" size="xs" prefixIcon="arrow-clockwise" onClick={() => openModal('cullSettings')}>Restart</Button>}
    >
      <Row active={filters.picked} onClick={() => setFilters({ picked: !filters.picked }, 'cull')}>
        <Icon name="flag" size="m" filled={filters.picked} />
        <Box sx={{ flex: 1 }}>My Selections</Box>
        <Box sx={{ color: t('ui-type-3') }}>{Object.keys(flagged).length}</Box>
      </Row>
      {group('ai', 'AI Selections', AI_SELECTIONS, <Tag size="xs" variant="success" backgroundStyle="color">5 ★</Tag>)}
      {group('review', 'For Review', FOR_REVIEW)}
      <Row onClick={() => clearFilters('cull')}>
        <Icon name="images" size="m" />
        <Box sx={{ flex: 1 }}>All Photos</Box>
        <Box sx={{ color: t('ui-type-3') }}>{photos.length}</Box>
      </Row>
    </PanelSection>
  );
}
