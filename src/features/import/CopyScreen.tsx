import { Box, Drawer, useMediaQuery, useTheme } from '@mui/material';
import { useRef, useState } from 'react';
import { useAppStore } from '../../app/store/useAppStore';
import { pendingSelected, selectedShown, shownPhotos, useImportStore } from '../../app/store/useImportStore';
import {
  Button, Checkbox, FilterButton, Icon, IconButton, Menu, MenuHeading, MenuItem, ProgressBar, SegmentedTabs, Text, Tooltip,
  c, space, stroke, t,
} from '../../design-system';
import { DestinationPanel } from './DestinationPanel';
import { EditableName } from './EditableName';
import { PhotoArea } from './PhotoArea';
import { SourcePanel } from './SourcePanel';

function ImportHeader() {
  const session = useImportStore((s) => s.session);
  const setName = useImportStore((s) => s.setAlbumName);
  const leave = useImportStore((s) => s.leaveImport);
  if (!session) return null;
  return (
    <Box component="header" sx={{ height: 48, flexShrink: 0, display: 'flex', alignItems: 'center', gap: space(8), px: space(12), backgroundColor: c('c-appbar-surface'), borderBottom: `${stroke(2)} solid ${c('c-divider')}` }}>
      <IconButton icon="house" label="Home" size={28} onClick={leave} />
      <Box sx={{ width: '1px', height: 16, backgroundColor: c('c-divider') }} />
      <EditableName
        value={session.addingTo ?? session.albumName}
        onChange={setName}
        readOnly={!!session.addingTo}
        maxWidth={144}
        inputWidth={220}
        variant="label-13m"
      />
      <Box sx={{ flex: 1 }} />
      <IconButton icon="chat-circle" label="Chat" size={28} tooltip={false} />
      <IconButton icon="dots-three-vertical" label="More" size={28} tooltip={false} />
    </Box>
  );
}

function PhotoToolbar({ onSources, onDestination }: { onSources?: () => void; onDestination?: () => void }) {
  const s = useImportStore((x) => x.session)!;
  const viewMode = useImportStore((x) => x.viewMode);
  const setViewMode = useImportStore((x) => x.setViewMode);
  const selectWhere = useImportStore((x) => x.selectWhere);
  const setFileType = useImportStore((x) => x.setFileType);
  const setSort = useImportStore((x) => x.setSort);
  const setGroupBy = useImportStore((x) => x.setGroupBy);
  const [menu, setMenu] = useState<null | 'select' | 'filter' | 'sort' | 'group'>(null);
  const refs = { select: useRef<HTMLButtonElement>(null), filter: useRef<HTMLButtonElement>(null), sort: useRef<HTMLButtonElement>(null), group: useRef<HTMLButtonElement>(null) };
  const shown = shownPhotos(s);
  const sel = shown.filter((p) => s.selection.has(p.id)).length;
  const list = viewMode === 'list' && !s.isInPlace;
  const groupLabel = { none: 'None', source: 'Source', date: 'Capture Date' }[s.groupBy];
  const close = () => setMenu(null);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: space(6), px: space(12), height: 44, flexShrink: 0, borderBottom: `${stroke(2)} solid ${c('c-divider')}`, overflowX: 'auto' }}>
      {onSources && <IconButton icon="sim-card" label="Sources" size={28} onClick={onSources} />}
      <Checkbox checked={!!shown.length && sel === shown.length} indeterminate={sel > 0 && sel < shown.length} disabled={!shown.length} onChange={(v) => selectWhere(v ? 'all' : 'none')} ariaLabel="Select all photos" />
      <IconButton ref={refs.select} icon="caret-down" label="Selection" onClick={() => setMenu('select')} />
      {!s.isInPlace && (
        <SegmentedTabs
          value={viewMode}
          onChange={setViewMode}
          variant="icon"
          size={28}
          ariaLabel="Layout"
          options={[{ value: 'list', icon: 'list-bullets', tooltip: 'List' }, { value: 'grid', icon: 'squares-four', tooltip: 'Grid' }]}
        />
      )}
      <FilterButton ref={refs.filter} icon="funnel" tooltip="File types" active={menu === 'filter' || !s.fileTypes.raw || !s.fileTypes.jpeg} onClick={() => setMenu('filter')} />
      <FilterButton ref={refs.sort} icon="arrows-down-up" tooltip="Sort" active={menu === 'sort'} onClick={() => setMenu('sort')} />
      <FilterButton ref={refs.group} label={<Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Group By: {groupLabel}</Box>} icon="circles-three" tooltip="Group by" caret active={menu === 'group'} onClick={() => setMenu('group')} />
      <Box sx={{ flex: 1 }} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(6), color: t('ui-type-2'), whiteSpace: 'nowrap' }}>
        <Icon name="image" size="m" />
        <Text variant="body-12r" color="ui-type-2" sx={{ fontVariantNumeric: 'tabular-nums' }}>{sel} / {shown.length}</Text>
      </Box>
      {onDestination && <IconButton icon="folder-simple" label="Destination" size={28} onClick={onDestination} />}

      <Menu open={menu === 'select'} anchorEl={refs.select.current} onClose={close} width={220} align="left">
        <MenuItem label="All" onClick={() => (selectWhere('all'), close())} />
        <MenuItem label="None" onClick={() => (selectWhere('none'), close())} />
        <MenuItem label="Invert Selection" onClick={() => (selectWhere('invert'), close())} />
        <MenuItem label="Images Locked in Camera" icon="lock" onClick={() => (selectWhere('locked'), close())} />
      </Menu>
      <Menu open={menu === 'filter'} anchorEl={refs.filter.current} onClose={close} width={180} align="left">
        <MenuHeading>File types</MenuHeading>
        <MenuItem label="RAW" leading={<Checkbox checked={s.fileTypes.raw} />} onClick={() => (setFileType('raw', !s.fileTypes.raw), close())} />
        <MenuItem label="JPEG/TIFF" leading={<Checkbox checked={s.fileTypes.jpeg} />} onClick={() => (setFileType('jpeg', !s.fileTypes.jpeg), close())} />
      </Menu>
      <Menu open={menu === 'sort'} anchorEl={refs.sort.current} onClose={close} width={200} align="left">
        <MenuHeading>Sort by</MenuHeading>
        <MenuItem checkable checked={s.sort.by === 'time'} label="Capture Time" onClick={() => setSort({ by: 'time' })} />
        <MenuItem checkable checked={s.sort.by === 'name'} label="File Name" onClick={() => setSort({ by: 'name' })} />
        <MenuHeading>Order</MenuHeading>
        <MenuItem checkable checked={s.sort.dir === 'asc'} label={s.sort.by === 'time' ? 'Oldest First' : 'A to Z'} onClick={() => setSort({ dir: 'asc' })} />
        <MenuItem checkable checked={s.sort.dir === 'desc'} label={s.sort.by === 'time' ? 'Newest First' : 'Z to A'} onClick={() => setSort({ dir: 'desc' })} />
      </Menu>
      <Menu open={menu === 'group'} anchorEl={refs.group.current} onClose={close} width={180} align="left">
        {!list && <MenuItem checkable checked={s.groupBy === 'none'} label="None" onClick={() => (setGroupBy('none'), close())} />}
        <MenuItem checkable checked={s.groupBy === 'source'} label="Source" onClick={() => (setGroupBy('source'), close())} />
        <MenuItem checkable checked={s.groupBy === 'date'} label="Capture Date" onClick={() => (setGroupBy('date'), close())} />
      </Menu>
    </Box>
  );
}

function CopyFooter() {
  const s = useImportStore((x) => x.session)!;
  const progress = useImportStore((x) => x.progress);
  const share = useImportStore((x) => x.shareImages);
  const setShare = useImportStore((x) => x.setShareImages);
  const runCopy = useImportStore((x) => x.runCopy);
  const cancel = useImportStore((x) => x.cancelCopy);
  const primary = useImportStore((x) => x.primaryAction);
  const selected = selectedShown(s).length;
  const pending = pendingSelected(s).length;
  const adding = !!s.addingTo;
  const target = adding ? 'Add to Album' : 'Create Album';
  const label = !s.isInPlace && (pending > 0 || selected === 0) ? `Ingest & ${target}` : target;

  if (progress) {
    const left = Math.round(((progress.total - progress.done) * 26) / 95);
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(12), flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: space(6) }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: space(8) }}>
            <Text variant="label-12m" color="ui-type-1">Ingesting {progress.done} of {progress.total} photos</Text>
            <Text variant="body-12r" color="ui-type-3">{left >= 60 ? `About ${Math.round(left / 60)} min left` : `About ${Math.max(1, left)} sec left`}</Text>
          </Box>
          <ProgressBar value={progress.done / progress.total} label="Ingest progress" />
        </Box>
        <Button variant="secondary" size={32} onClick={cancel}>Cancel</Button>
      </Box>
    );
  }
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), flexWrap: 'wrap', rowGap: space(8) }}>
      <Checkbox checked={share} onChange={setShare} label="Share images to help improve Aftershoot" />
      <Box sx={{ flex: 1 }} />
      {selected === 0 && <Text variant="body-12r" color="ui-type-3">{s.isInPlace ? 'Select photos to add' : 'Select photos to ingest'}</Text>}
      {!s.isInPlace && (
        <Tooltip title={pending ? '' : 'Add another source to ingest again'}>
          <span><Button variant="secondary" size={32} disabled={!pending} onClick={() => runCopy('add')}>Ingest & Add Source</Button></span>
        </Tooltip>
      )}
      <Button variant="primary" size={32} disabled={selected === 0} onClick={primary}>{label}</Button>
    </Box>
  );
}

/** The import screen: sources, photo selection, destination, then ingest and create the album. */
export function CopyScreen() {
  const session = useImportStore((s) => s.session);
  const progress = useImportStore((s) => s.progress);
  const goHome = useAppStore((s) => s.goHome);
  const theme = useTheme();
  const narrow = useMediaQuery(theme.breakpoints.down('md'));
  const [drawer, setDrawer] = useState<null | 'source' | 'dest'>(null);
  if (!session) {
    // Nothing to show (e.g. session finished while on this screen).
    queueMicrotask(goHome);
    return null;
  }
  const showDest = !session.isInPlace;
  const busy = progress ? { opacity: 0.5, pointerEvents: 'none' as const } : {};
  const panelSx = { backgroundColor: c('c-panel-surface'), minHeight: 0 };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: t('ui-surface-0') }}>
      <ImportHeader />
      <Box sx={{ flex: 1, display: 'flex', minHeight: 0, transition: 'opacity .2s', ...busy }} inert={!!progress}>
        {!narrow && (
          <Box sx={{ width: 300, flexShrink: 0, borderRight: `${stroke(2)} solid ${c('c-divider')}`, ...panelSx }}>
            <SourcePanel />
          </Box>
        )}
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', backgroundColor: c('c-canvas-surface') }}>
          <PhotoToolbar onSources={narrow ? () => setDrawer('source') : undefined} onDestination={narrow && showDest ? () => setDrawer('dest') : undefined} />
          <Box sx={{ flex: 1, overflowY: 'auto' }}>
            <PhotoArea />
          </Box>
        </Box>
        {!narrow && showDest && (
          <Box sx={{ width: 344, flexShrink: 0, borderLeft: `${stroke(2)} solid ${c('c-divider')}`, ...panelSx }}>
            <DestinationPanel />
          </Box>
        )}
      </Box>
      <Box sx={{ flexShrink: 0, px: space(12), py: space(8), minHeight: 48, display: 'flex', flexDirection: 'column', justifyContent: 'center', borderTop: `${stroke(2)} solid ${c('c-divider')}`, backgroundColor: c('c-appbar-surface') }}>
        <CopyFooter />
      </Box>
      {narrow && (
        <>
          <Drawer anchor="left" open={drawer === 'source'} onClose={() => setDrawer(null)} slotProps={{ paper: { sx: { width: 'min(320px, 88vw)' } } }}>
            <SourcePanel />
          </Drawer>
          <Drawer anchor="right" open={drawer === 'dest' && showDest} onClose={() => setDrawer(null)} slotProps={{ paper: { sx: { width: 'min(360px, 92vw)' } } }}>
            <DestinationPanel />
          </Drawer>
        </>
      )}
    </Box>
  );
}
