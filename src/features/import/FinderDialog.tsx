import { Box, ButtonBase, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { FINDER_FAVORITES, FINDER_LOCATIONS, finderList, type FinderItem } from '../../app/data/mockImport';
import { useImportStore, type FinderMode } from '../../app/store/useImportStore';
import { plural } from '../../app/lib/hash';
import { Button, Dialog, Icon, IconButton, Select, Text, c, radius, space, stroke, t, textStyle, type IconName, type SelectOption } from '../../design-system';

const START: Record<FinderMode, string> = {
  import: '~/Pictures',
  copyFolder: '/Volumes/NIKON D7200',
  addFolder: '~/Pictures',
  copyFiles: '/Volumes/NIKON D7200/DCIM',
  addFiles: '~/Pictures',
};

const favPath = (n: string) => `~/${n}`;
const locPath = (n: string) => (n === 'Macintosh HD' ? '/' : `/Volumes/${n}`);
const nameOf = (path: string) => (path === '/' ? 'Macintosh HD' : path.split('/').filter(Boolean).pop() ?? path);

/** Stand-in for the macOS file picker. All folders and files are mock data. */
export function FinderDialog() {
  const finder = useImportStore((s) => s.finder);
  const close = useImportStore((s) => s.closeFinder);
  const complete = useImportStore((s) => s.completeFinder);
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const [path, setPath] = useState(START[finder.mode]);
  const [history, setHistory] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (finder.open) {
      setPath(START[finder.mode]);
      setHistory([]);
      setSelected([]);
    }
  }, [finder.open, finder.mode]);

  const mode = finder.mode;
  const folderMode = mode === 'copyFolder' || mode === 'addFolder';
  const filesMode = mode === 'copyFiles' || mode === 'addFiles';
  const items = useMemo(() => finderList(path), [path]);
  const picked = items.filter((i) => selected.includes(i.path));

  const go = (p: string, push = true) => {
    if (push) setHistory((h) => [...h, path]);
    setPath(p);
    setSelected([]);
  };
  const back = () => {
    const prev = history[history.length - 1];
    if (prev === undefined) return;
    setHistory((h) => h.slice(0, -1));
    setPath(prev);
    setSelected([]);
  };

  const disabledItem = (i: FinderItem) => i.kind === 'document' || (folderMode && i.kind === 'image');

  const onClick = (i: FinderItem, e: React.MouseEvent) => {
    if (disabledItem(i)) return;
    const has = selected.includes(i.path);
    if (folderMode) return setSelected(has ? [] : [i.path]);
    if (filesMode) {
      if (i.kind !== 'image') return;
      return setSelected(has ? selected.filter((x) => x !== i.path) : [...selected, i.path]);
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey) setSelected(has ? selected.filter((x) => x !== i.path) : [...selected, i.path]);
    else setSelected([i.path]);
  };
  const onDouble = (i: FinderItem) => {
    if (i.kind === 'folder') return go(i.path);
    if (i.kind === 'image' && mode === 'import') complete(path, [i]);
  };

  const files = picked.filter((p) => p.kind === 'image').length;
  const folders = picked.filter((p) => p.kind === 'folder').length;
  let label = 'Import';
  if (folderMode) label = folders ? 'Import Folder' : 'Import this Folder';
  else if (files && folders) label = `Import ${files + folders} Items`;
  else if (files) label = files === 1 ? 'Import File' : `Import ${files} Files`;
  else if (folders) label = folders === 1 ? 'Import Folder' : `Import ${folders} Folders`;
  const importDisabled = filesMode && !files;

  const sideItem = (label: string, p: string, icon: IconName, eject?: boolean) => (
    <ButtonBase
      key={p}
      onClick={() => go(p)}
      sx={{
        width: '100%', height: 26, px: space(8), gap: space(6), justifyContent: 'flex-start', borderRadius: radius('md'),
        ...textStyle('body-12r'), color: path === p ? t('ui-type-0') : t('ui-type-2'),
        backgroundColor: path === p ? t('ui-surface-transparent--overlay3') : 'transparent',
        '&:hover': { backgroundColor: t('ui-surface-transparent--overlay2') },
      }}
    >
      <Icon name={icon} size="m" />
      <Box component="span" sx={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</Box>
      {eject && <Icon name="eject" size="s" />}
    </ButtonBase>
  );

  return (
    <Dialog
      open={finder.open}
      onClose={close}
      width="regular"
      bare
      paperSx={{ height: phone ? '100%' : 420, backgroundColor: t('ui-surface-2') }}
      sx={{ zIndex: 1350 }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), px: space(12), height: 44, borderBottom: `${stroke(2)} solid ${c('c-divider')}`, flexShrink: 0 }}>
          <IconButton icon="caret-left" label="Back" size={28} disabled={!history.length} onClick={back} />
          <Text variant="heading-13sb" color="ui-type-0" truncate sx={{ flex: 1 }}>{nameOf(path)}</Text>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: space(4), color: t('ui-type-3'), ...textStyle('body-12r') }}>
            <Icon name="magnifying-glass" size="m" /> {!phone && 'Search'}
          </Box>
          {phone && <IconButton icon="x" label="Close" size={28} onClick={close} />}
        </Box>
        {phone && (
          <Box sx={{ p: space(8), borderBottom: `${stroke(2)} solid ${c('c-divider')}` }}>
            <Select
              fullWidth
              value={path}
              onChange={(v) => go(v)}
              options={[
                ...FINDER_FAVORITES.map((n) => ({ value: favPath(n), label: n, group: 'Favorites', icon: 'folder' as const })),
                ...FINDER_LOCATIONS.map((n) => ({ value: locPath(n), label: n, group: 'Locations', icon: n === 'Macintosh HD' ? ('hard-drive' as const) : ('sim-card' as const) })),
                ...(FINDER_FAVORITES.map(favPath).concat(FINDER_LOCATIONS.map(locPath)).includes(path) ? [] : [{ value: path, label: nameOf(path), icon: 'folder-open' as const }]),
              ] satisfies SelectOption<string>[]}
            />
          </Box>
        )}
        <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {!phone && (
            <Box sx={{ width: 168, flexShrink: 0, p: space(8), borderRight: `${stroke(2)} solid ${c('c-divider')}`, overflowY: 'auto', backgroundColor: t('ui-surface-1') }}>
              <Text variant="subheading-11sb" color="ui-type-3" component="div" sx={{ px: space(8), py: space(6) }}>Favorites</Text>
              {FINDER_FAVORITES.map((n) => sideItem(n, favPath(n), n === 'Downloads' ? 'download-simple' : n === 'Desktop' ? 'desktop' : 'folder'))}
              <Text variant="subheading-11sb" color="ui-type-3" component="div" sx={{ px: space(8), pt: space(12), pb: space(6) }}>Locations</Text>
              {FINDER_LOCATIONS.map((n) => sideItem(n, locPath(n), n === 'Macintosh HD' ? 'hard-drive' : 'sim-card', n !== 'Macintosh HD'))}
            </Box>
          )}
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 120px', px: space(12), height: 28, alignItems: 'center', borderBottom: `${stroke(2)} solid ${c('c-divider')}`, ...textStyle('label-11m'), color: t('ui-type-3') }}>
              <span>Name</span>
              <span>Kind</span>
            </Box>
            <Box role="listbox" aria-multiselectable={!folderMode} sx={{ flex: 1, overflowY: 'auto', p: space(4) }}>
              {items.map((i) => {
                const sel = selected.includes(i.path);
                const dis = disabledItem(i);
                return (
                  <Box
                    key={i.path}
                    role="option"
                    aria-selected={sel}
                    aria-disabled={dis}
                    onClick={(e) => onClick(i, e)}
                    onDoubleClick={() => onDouble(i)}
                    sx={{
                      display: 'grid', gridTemplateColumns: '1fr 120px', alignItems: 'center', height: 26, px: space(8), borderRadius: radius('md'),
                      ...textStyle('body-12r'), cursor: dis ? 'default' : 'pointer', opacity: dis ? 0.4 : 1, userSelect: 'none',
                      color: sel ? t('ui-type-white') : t('ui-type-1'),
                      backgroundColor: sel ? t('ui-surface-primary') : 'transparent',
                      '&:hover': { backgroundColor: sel ? t('ui-surface-primary') : dis ? 'transparent' : t('ui-surface-transparent--overlay2') },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), minWidth: 0 }}>
                      <Icon name={i.kind === 'folder' ? 'folder' : i.kind === 'image' ? 'image' : 'file-text'} size="m" filled={i.kind === 'folder'} color={sel ? undefined : i.kind === 'folder' ? t('ui-type-accent') : undefined} />
                      <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.name}</Box>
                    </Box>
                    <Box component="span" sx={{ color: sel ? t('ui-type-white') : t('ui-type-3') }}>
                      {i.kind === 'folder' ? 'Folder' : i.kind === 'image' ? `${i.name.split('.').pop()} image` : 'PDF Document'}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: space(8), px: space(12), py: space(10), borderTop: `${stroke(2)} solid ${c('c-divider')}`, flexShrink: 0 }}>
          <Text variant="body-12r" color="ui-type-3" sx={{ flex: 1 }}>{picked.length ? `${plural(picked.length, 'item')} selected` : ''}</Text>
          <Button variant="secondary" onClick={close}>Cancel</Button>
          <Button variant="primary" disabled={importDisabled} onClick={() => complete(path, picked)}>{label}</Button>
        </Box>
      </Box>
    </Dialog>
  );
}
