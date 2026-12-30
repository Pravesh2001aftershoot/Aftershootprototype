import { Box, ButtonBase, type PopoverPosition } from '@mui/material';
import { useRef, useState } from 'react';
import { foldersOf, useImportStore, type ImportSource } from '../../app/store/useImportStore';
import { useAppStore } from '../../app/store/useAppStore';
import {
  Button, Checkbox, Icon, IconButton, Menu, MenuDivider, MenuItem, Text, Tooltip, c, radius, space, stroke, t, textStyle,
} from '../../design-system';

const KIND_ICON = { card: 'sim-card', drive: 'hard-drive', computer: 'laptop' } as const;

function FolderTree({ src }: { src: ImportSource }) {
  const hidden = useImportStore((s) => s.session?.hidden ?? []);
  const setFolderVisible = useImportStore((s) => s.setFolderVisible);
  const [open, setOpen] = useState<string[]>([src.root]);
  const folders = foldersOf(src);
  const keyOf = (f: string) => `${src.id}::${f}`;
  const under = (f: string, p: string) => f === p || f.startsWith(`${p}/`);
  const isHidden = (f: string) => hidden.some((k) => k.startsWith(`${src.id}::`) && under(f, k.split('::')[1]));
  const partly = (f: string) => hidden.some((k) => k.startsWith(`${src.id}::`) && k !== keyOf(f) && under(k.split('::')[1], f));
  const children = (p: string) => folders.filter((f) => f !== p && f.startsWith(`${p}/`) && !f.slice(p.length + 1).includes('/'));
  const count = (f: string) => src.photos.filter((ph) => under(ph.folder, f)).length;

  const row = (f: string, depth: number): React.ReactNode => {
    const kids = children(f);
    const expanded = open.includes(f);
    const hid = isHidden(f);
    return (
      <Box key={f}>
        <Box sx={{ display: 'flex', alignItems: 'center', height: 24, pl: `${depth * 12}px`, gap: space(4), ...textStyle('body-12r'), color: t('ui-type-2') }}>
          <ButtonBase
            aria-label={expanded ? 'Collapse' : 'Expand'}
            onClick={() => setOpen(expanded ? open.filter((x) => x !== f) : [...open, f])}
            sx={{ width: 16, height: 16, visibility: kids.length ? 'visible' : 'hidden', color: t('ui-type-3'), borderRadius: radius('xs') }}
          >
            <Icon name="caret-right" size="m" style={{ transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform .15s' }} />
          </ButtonBase>
          <Checkbox size={12} checked={!hid} indeterminate={!hid && partly(f)} onChange={(v) => setFolderVisible(src.id, f, v)} ariaLabel={`Show ${f}`} />
          <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: hid ? t('ui-type-3') : t('ui-type-1') }}>{f.split('/').pop()}</Box>
          <Box component="span" sx={{ color: t('ui-type-3'), fontVariantNumeric: 'tabular-nums', pr: space(4) }}>{count(f)}</Box>
        </Box>
        {expanded && kids.map((k) => row(k, depth + 1))}
      </Box>
    );
  };
  return <Box sx={{ mt: space(6) }}>{row(src.root, 0)}</Box>;
}

function SourceCard({ src }: { src: ImportSource }) {
  const remove = useImportStore((s) => s.removeSource);
  const eject = useImportStore((s) => s.ejectSource);
  const setSub = useImportStore((s) => s.setIncludeSubfolders);
  const toast = useAppStore((s) => s.showToast);
  const ref = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState(false);
  return (
    <Box sx={{ p: space(10), borderRadius: radius('lg'), backgroundColor: t('ui-surface-2'), border: `${stroke(2)} solid ${c('c-divider')}` }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8) }}>
        <Icon name={KIND_ICON[src.kind]} size="m" color={t('ui-type-2')} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Text variant="label-12m" color="ui-type-0" truncate component="div">{src.name}</Text>
          {src.pickedFrom && <Text variant="body-12r" color="ui-type-3" truncate component="div">from {src.pickedFrom}</Text>}
        </Box>
        {src.ingested ? (
          (src.kind === 'card' || src.kind === 'drive') && (
            <Tooltip title={src.ejected ? 'Ejected' : ''}>
              <span>
                <Button size={24} variant="ghost" startIcon="eject" disabled={src.ejected} onClick={() => eject(src.id)}>Eject</Button>
              </span>
            </Tooltip>
          )
        ) : (
          <IconButton ref={ref} icon="dots-three-vertical" label="Source options" onClick={() => setMenu(true)} />
        )}
      </Box>
      {src.ingested ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: space(6), mt: space(6), ...textStyle('body-12r'), color: t('ui-type-2') }}>
          <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Ingested • {src.ingestedTo?.split('/').pop()}</Box>
          <span>{src.photos.length}</span>
          <Icon name="seal-check" size="m" filled color={t('ui-surface-selected')} />
        </Box>
      ) : (
        <FolderTree src={src} />
      )}
      <Menu open={menu} anchorEl={ref.current} onClose={() => setMenu(false)} width={220}>
        <MenuItem label="Show in Finder" icon="folder-open" onClick={() => (setMenu(false), toast(`Opens Finder at ${src.path}`))} />
        {!src.isFiles && (
          <MenuItem label="Include subfolders" leading={<Checkbox checked={src.includeSubfolders} />} onClick={() => setSub(src.id, !src.includeSubfolders)} />
        )}
        <MenuDivider />
        <MenuItem label="Remove" icon="trash" negative onClick={() => (setMenu(false), remove(src.id))} />
      </Menu>
    </Box>
  );
}

/** Left panel: ingested sources first, then pending ones with folder trees; sticky Add Source. */
export function SourcePanel() {
  const sources = useImportStore((s) => s.session?.sources ?? []);
  const addCard = useImportStore((s) => s.addCard);
  const openFinder = useImportStore((s) => s.openFinder);
  const [pos, setPos] = useState<PopoverPosition | null>(null);
  const ordered = [...sources.filter((s) => s.ingested), ...sources.filter((s) => !s.ingested)];
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <Box sx={{ px: space(12), pt: space(12), pb: space(6) }}>
        <Text variant="subheading-11sb" color="ui-type-3">Source</Text>
      </Box>
      <Box sx={{ flex: 1, overflowY: 'auto', px: space(12), display: 'flex', flexDirection: 'column', gap: space(8), pb: space(8) }}>
        {ordered.map((s) => <SourceCard key={s.id} src={s} />)}
      </Box>
      <Box sx={{ p: space(12), borderTop: `${stroke(2)} solid ${c('c-divider')}`, position: 'sticky', bottom: 0, backgroundColor: c('c-panel-surface') }}>
        <Button fullWidth variant="secondary" startIcon="plus" onClick={(e) => setPos({ left: e.clientX, top: e.clientY })}>Add Source</Button>
      </Box>
      <Menu open={!!pos} position={pos} onClose={() => setPos(null)} width={200} align="left">
        <MenuItem label="CANON 720D" icon="sim-card" onClick={() => (setPos(null), addCard('CANON 720D'))} />
        <MenuItem label="SANDISK" icon="sim-card" onClick={() => (setPos(null), addCard('SANDISK'))} />
        <MenuDivider />
        <MenuItem label="Add Folder" icon="folder-plus" onClick={() => (setPos(null), openFinder('addFolder'))} />
        <MenuItem label="Add Files" icon="file-plus" onClick={() => (setPos(null), openFinder('addFiles'))} />
      </Menu>
    </Box>
  );
}
