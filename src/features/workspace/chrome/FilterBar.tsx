import { Box, ButtonBase, useMediaQuery, useTheme } from '@mui/material';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Checkbox, FilterButton, Icon, Menu, MenuHeading, radius, RATING_COLOR_NAME, ratingSurface, space, stroke, t, textStyle, type Rating, type IconName,
} from '../../../design-system';
import { CAMERAS } from '../../../app/data/photos';
import { activeFilterCount, emptyFilters, photoPasses, type FilterSet, type ImageStatus } from '../../../app/store/filters';
import { useActiveFilters, useFilterCounter, usePhotoContext } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { AI_SELECTIONS, FOR_REVIEW, STATUS_LABEL, TAG_ORDER, VERDICT_LABEL, VERDICT_RATING } from '../panels/cullLabels';
import { PersonAvatar, personName } from '../panels/people';

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function ClearLink({ onClick }: { onClick: () => void }) {
  return (
    <ButtonBase onClick={onClick} sx={{ ...textStyle('label-11m'), color: t('ui-type-2'), textDecoration: 'underline', textUnderlineOffset: 3, textTransform: 'none', letterSpacing: 0 }}>
      Clear
    </ButtonBase>
  );
}

/** A filter trigger with its own menu. */
function FilterMenu(props: { label: string; icon: IconName; count?: number; active?: boolean; width: number; showLabel: boolean; children: ReactNode; caret?: boolean; iconNode?: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <FilterButton
        ref={ref}
        icon={props.iconNode ? undefined : props.icon}
        label={
          props.iconNode ? (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: space(6) }}>
              {props.iconNode}
              {props.showLabel && props.label}
            </Box>
          ) : props.showLabel ? props.label : undefined
        }
        tooltip={props.showLabel ? undefined : props.label}
        count={props.count}
        active={open || props.active}
        caret={props.caret && props.showLabel}
        onClick={() => setOpen(true)}
      />
      <Menu open={open} anchorEl={ref.current} onClose={() => setOpen(false)} width={props.width}>
        {props.children}
      </Menu>
    </>
  );
}

function Tile({ selected, onClick, children, count, swatch }: { selected: boolean; onClick: () => void; children?: ReactNode; count: number; swatch?: string }) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-pressed={selected}
      sx={{
        flexDirection: 'column', gap: space(4), py: space(8), borderRadius: radius('lg'),
        backgroundColor: selected ? t('ui-surface-3') : 'transparent',
        boxShadow: `inset 0 0 0 ${stroke(2)} ${selected ? t('ui-edge-4') : t('ui-edge-6')}`,
        color: t('ui-type-1'), ...textStyle('label-11m'),
        '&:hover': { backgroundColor: t('ui-surface-3') },
      }}
    >
      {swatch ? <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: swatch, boxShadow: `inset 0 0 0 ${stroke(2)} ${t('ui-edge-5')}` }} /> : children}
      <Box sx={{ color: t('ui-type-3'), ...textStyle('label-10m') }}>{count}</Box>
    </ButtonBase>
  );
}

function CheckRow({ label, checked, onChange, count, trailing }: { label: ReactNode; checked: boolean; onChange: () => void; count?: number; trailing?: ReactNode }) {
  return (
    <Box
      onClick={onChange}
      sx={{ display: 'flex', alignItems: 'center', gap: space(8), minHeight: 28, px: space(8), borderRadius: radius('md'), cursor: 'pointer', '&:hover': { bgcolor: 'var(--c-menu-item-surface-hover)' } }}
    >
      <Checkbox checked={checked} onChange={onChange} />
      <Box sx={{ flex: 1, ...textStyle('body-12r'), color: t('ui-type-1') }}>{label}</Box>
      {trailing}
      {count != null && <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-3') }}>{count}</Box>}
    </Box>
  );
}

/** Filters for the grid, Loupe filmstrip and Survey. Applies immediately; menus stay open. */
export function FilterBar() {
  const theme = useTheme();
  const showLabel = useMediaQuery(theme.breakpoints.up('lg'));
  const f = useActiveFilters();
  const setFilters = useWorkspaceStore((s) => s.setFilters);
  const tab = useWorkspaceStore((s) => s.tab);
  const cullDone = useWorkspaceStore((s) => s.cull.status === 'complete');
  const photos = useWorkspaceStore((s) => s.photos);
  const count = useFilterCounter();
  const ctx = usePhotoContext();

  const people = useMemo(() => {
    const m = new Map<number, number>();
    for (const ph of photos) for (const x of ph.people) m.set(x, (m.get(x) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([person]) => person);
  }, [photos]);

  const set = (patch: Partial<FilterSet>) => setFilters(patch);
  const setMore = (patch: Partial<FilterSet['more']>) => setFilters({ more: { ...f.more, ...patch } });
  const moreCount = Object.values(f.more).reduce((n, a) => n + a.length, 0);
  const cullCount = (v: (typeof AI_SELECTIONS)[number]) =>
    photos.filter((p) => p.verdict === v && photoPasses(p, { ...f, cull: [v] }, ctx, { picked: true, ratings: true, tags: true })).length;

  const statusMenu = (
    <>
      <MenuHeading action={<ClearLink onClick={() => set({ status: [] })} />}>Image Status</MenuHeading>
      {(Object.keys(STATUS_LABEL) as ImageStatus[]).map((s) => (
        <CheckRow key={s} label={STATUS_LABEL[s]} checked={f.status.includes(s)} onChange={() => set({ status: toggle(f.status, s) })} />
      ))}
    </>
  );

  const moreSection = <K extends keyof FilterSet['more']>(title: string, key: K, opts: { value: FilterSet['more'][K][number]; label: string }[]) => (
    <Box>
      <MenuHeading>{title}</MenuHeading>
      {opts.map((o) => (
        <CheckRow
          key={String(o.value)}
          label={o.label}
          checked={(f.more[key] as string[]).includes(o.value as string)}
          onChange={() => setMore({ [key]: toggle(f.more[key] as string[], o.value as string) } as Partial<FilterSet['more']>)}
        />
      ))}
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: space(2), flexShrink: 0 }}>
      <FilterButton icon="flag" iconFilled label={showLabel ? 'Picked' : undefined} tooltip={showLabel ? undefined : 'Picked'} active={f.picked} onClick={() => set({ picked: !f.picked })} />
      <FilterButton icon="flag" iconFilled={false} label={showLabel ? 'Rejected' : undefined} tooltip={showLabel ? undefined : 'Rejected'} active={f.rejected} onClick={() => set({ rejected: !f.rejected })} />

      <FilterMenu label="Ratings" icon="star" count={f.ratings.length} active={f.ratings.length > 0} width={264} showLabel={showLabel} caret>
        <MenuHeading action={<ClearLink onClick={() => set({ ratings: [] })} />}>Ratings</MenuHeading>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: space(4), p: space(4) }}>
          {([0, 1, 2, 3, 4, 5] as Rating[]).map((r) => (
            <Tile key={r} selected={f.ratings.includes(r)} onClick={() => set({ ratings: toggle(f.ratings, r) })} count={count({ ratings: [r] }, { ratings: true, cull: true })}>
              {r === 0 ? <Icon name="star" size="m" /> : <Box sx={{ display: 'flex', alignItems: 'center' }}>{r}<Icon name="star" size="s" filled /></Box>}
            </Tile>
          ))}
        </Box>
      </FilterMenu>

      <FilterMenu label="Tags" icon="palette" count={f.tags.length} active={f.tags.length > 0} width={264} showLabel={showLabel} caret>
        <MenuHeading action={<ClearLink onClick={() => set({ tags: [] })} />}>Color Tags</MenuHeading>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: space(4), p: space(4) }}>
          {TAG_ORDER.map((r) => (
            <Box key={r} title={RATING_COLOR_NAME[r]}>
              <Tile selected={f.tags.includes(r)} onClick={() => set({ tags: toggle(f.tags, r) })} count={count({ tags: [r] }, { tags: true, cull: true })} swatch={r === 0 ? 'transparent' : ratingSurface(r)} />
            </Box>
          ))}
        </Box>
      </FilterMenu>

      <FilterMenu
        label="People"
        icon="smiley"
        width={Math.min(479, typeof window !== 'undefined' ? window.innerWidth - 16 : 479)}
        active={f.people.length > 0}
        count={f.people.length}
        showLabel={showLabel}
        iconNode={
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {people.slice(0, 3).map((x, i) => (
              <Box key={x} sx={{ ml: i ? '-6px' : 0 }}><PersonAvatar person={x} size={18} /></Box>
            ))}
            {people.length > 3 && <Box sx={{ ml: space(4), ...textStyle('label-10m'), color: t('ui-type-3') }}>+{people.length - 3}</Box>}
          </Box>
        }
      >
        <MenuHeading action={<ClearLink onClick={() => set({ people: [] })} />}>People</MenuHeading>
        {people.length === 0 ? (
          <Box sx={{ p: space(12), ...textStyle('body-12r'), color: t('ui-type-3') }}>No people detected in this album.</Box>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: space(8), p: space(8), maxHeight: 348, overflowY: 'auto' }}>
            {people.map((x) => {
              const sel = f.people.includes(x);
              return (
                <ButtonBase key={x} onClick={() => set({ people: toggle(f.people, x) })} sx={{ flexDirection: 'column', gap: space(4), borderRadius: radius('lg'), p: space(4), '&:hover': { bgcolor: t('ui-surface-3') } }}>
                  <PersonAvatar person={x} size={52} selected={sel} />
                  <Box sx={{ ...textStyle('label-11m'), color: sel ? t('ui-type-0') : t('ui-type-2') }}>{personName(x)}</Box>
                  <Box sx={{ ...textStyle('label-10m'), color: t('ui-type-3') }}>{count({ people: [x], peopleMode: 'any' }, { people: true })}</Box>
                </ButtonBase>
              );
            })}
          </Box>
        )}
        <Box sx={{ display: 'flex', gap: space(16), px: space(8), py: space(8), borderTop: `${stroke(2)} solid ${t('ui-edge-6')}` }}>
          <Checkbox checked={f.peopleMode === 'any'} onChange={() => set({ peopleMode: 'any' })} label="At least One" />
          <Checkbox checked={f.peopleMode === 'all'} onChange={() => set({ peopleMode: 'all' })} label="Everyone" />
        </Box>
      </FilterMenu>

      {tab !== 'cull' && cullDone && (
        <FilterMenu label="Cull Filters" icon="sparkle" count={f.cull.length} active={f.cull.length > 0} width={213} showLabel={showLabel} caret>
          <MenuHeading action={<ClearLink onClick={() => set({ cull: [] })} />}>Cull Filters</MenuHeading>
          <MenuHeading>AI Selections</MenuHeading>
          {AI_SELECTIONS.map((v) => (
            <CheckRow key={v} label={VERDICT_LABEL[v]} checked={f.cull.includes(v)} onChange={() => set({ cull: toggle(f.cull, v) })} count={cullCount(v)}
              trailing={<Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: ratingSurface(VERDICT_RATING[v]) }} />} />
          ))}
          <MenuHeading>For Review</MenuHeading>
          {FOR_REVIEW.map((v) => (
            <CheckRow key={v} label={VERDICT_LABEL[v]} checked={f.cull.includes(v)} onChange={() => set({ cull: toggle(f.cull, v) })} count={cullCount(v)}
              trailing={<Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: ratingSurface(VERDICT_RATING[v]) }} />} />
          ))}
        </FilterMenu>
      )}

      <FilterMenu label="Image Status" icon="sliders-horizontal" count={f.status.length} active={f.status.length > 0} width={213} showLabel={showLabel} caret>
        {statusMenu}
      </FilterMenu>

      <FilterMenu label="More" icon="funnel-simple" count={moreCount} active={moreCount > 0} width={Math.min(419, typeof window !== 'undefined' ? window.innerWidth - 16 : 419)} showLabel={showLabel} caret>
        <MenuHeading action={<ClearLink onClick={() => set({ more: emptyFilters().more, status: [] })} />}>More Filters</MenuHeading>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: space(8) }}>
          <Box>
            {moreSection('File Type', 'fileType', [{ value: 'RAW', label: 'RAW' }, { value: 'JPEG', label: 'JPEG' }])}
            {moreSection('Orientation', 'orientation', [{ value: 'landscape', label: 'Landscape' }, { value: 'portrait', label: 'Portrait' }])}
            {moreSection('Duplicates', 'duplicates', [{ value: 'with', label: 'With Duplicates' }, { value: 'without', label: 'Without Duplicates' }])}
          </Box>
          <Box>
            {moreSection('Faces', 'faces', [{ value: 'with', label: 'With Faces' }, { value: 'without', label: 'Without Faces' }])}
            {moreSection('Camera Model', 'camera', CAMERAS.map((cm) => ({ value: cm, label: cm })))}
            {statusMenu}
          </Box>
        </Box>
      </FilterMenu>

      {activeFilterCount(f) > 0 && !showLabel && <Box sx={{ width: space(4) }} />}
    </Box>
  );
}
