import { Box, ButtonBase, type PopoverPosition } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { MEMORY_CARDS } from '../../app/data/mockImport';
import { useAppStore } from '../../app/store/useAppStore';
import { useImportStore } from '../../app/store/useImportStore';
import { plural } from '../../app/lib/hash';
import {
  Checkbox, Dialog, Icon, IconButton, Menu, MenuDivider, MenuItem, SelectableCard, Text, radius, space, stroke, t, textStyle,
} from '../../design-system';
import { EditableName } from './EditableName';

/** Name the album and choose how photos arrive (Finder, memory cards, tethered). */
export function NewAlbumDialog() {
  const { open, addTo } = useAppStore((s) => s.newAlbum);
  const close = useAppStore((s) => s.closeNewAlbum);
  const startTethered = useAppStore((s) => s.startTethered);
  const openFinder = useImportStore((s) => s.openFinder);
  const importCards = useImportStore((s) => s.importCards);
  const [name, setName] = useState('');
  const [menuPos, setMenuPos] = useState<PopoverPosition | null>(null);
  const [ticked, setTicked] = useState<string[]>(MEMORY_CARDS.map((c) => c.id));
  const cardRow = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) setName(addTo ?? '');
  }, [open, addTo]);

  const albumName = addTo ?? (name.trim() || 'Untitled Album');
  const openCardMenu = (e: React.MouseEvent | React.KeyboardEvent) => {
    setTicked(MEMORY_CARDS.map((x) => x.id));
    if ('clientX' in e && e.clientX) setMenuPos({ left: e.clientX, top: e.clientY });
    else {
      const r = cardRow.current?.getBoundingClientRect();
      setMenuPos(r ? { left: r.left + r.width / 2 - 130, top: r.bottom } : { left: 200, top: 200 });
    }
  };
  const cards = MEMORY_CARDS.filter((x) => ticked.includes(x.id));
  const total = cards.reduce((n, x) => n + x.count, 0);

  return (
    <Dialog open={open} onClose={close} width="wide" tone="deep" bare>
      <Box sx={{ p: { xs: space(16), sm: space(24) }, display: 'flex', flexDirection: 'column', gap: space(20) }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: space(12), minHeight: 36 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {open && <EditableName value={name} onChange={setName} readOnly={!!addTo} startEditing={!addTo} maxLength={80} variant="heading-20sb" />}
          </Box>
          <IconButton icon="close" label="Close" size={32} onClick={close} />
        </Box>

        <ButtonBase
          onClick={() => openFinder('import', { albumName, addTo })}
          sx={{
            height: { xs: 220, sm: 320 }, width: '100%', borderRadius: radius('2xl'), flexDirection: 'column', gap: space(12),
            backgroundColor: t('ui-surface-1'), border: `${stroke(2)} dashed ${t('ui-edge-5')}`,
            '& .art': { opacity: 0.63, transition: 'opacity .25s' }, '&:hover .art': { opacity: 0.85 },
          }}
        >
          <Box className="art" sx={{ display: 'flex', gap: space(8), color: t('ui-type-1') }}>
            {['photo', 'add_photo_alternate', 'photo_library'].map((i, k) => (
              <Box key={i} sx={{ width: 56, height: 56, borderRadius: radius('xl'), backgroundColor: t('ui-surface-3'), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${(k - 1) * 8}deg) translateY(${k === 1 ? -6 : 0}px)` }}>
                <Icon name={i} size="xl" filled={k === 1} />
              </Box>
            ))}
          </Box>
          <Text variant="subheading-12sb" color="ui-type-3">RAW / JPEG / TIFF</Text>
          <Text variant="heading-16sb" color="ui-type-0" sx={{ px: space(16), textAlign: 'center' }}>Import your albums to cull, edit, and retouch with AI</Text>
        </ButtonBase>

        <ButtonBase
          ref={cardRow}
          onClick={openCardMenu}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openCardMenu(e))}
          sx={{ height: 64, borderRadius: radius('xl'), gap: space(8), backgroundColor: t('ui-surface-1'), color: t('ui-type-2'), ...textStyle('body-14r'), '&:hover': { backgroundColor: t('ui-surface-2'), color: t('ui-type-1') } }}
        >
          or <Icon name="sd_card" size="lg" /> <Box component="span" sx={{ color: t('ui-type-0') }}>Ingest Images from a memory card</Box>
        </ButtonBase>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: space(12) }}>
          <SelectableCard
            layout="row"
            icon="photo_camera"
            title={<Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: space(6) }}>Tethered Shooting <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: t('ui-type-accent--default--success') }} /></Box>}
            description="Live capture with real-time edits"
            onClick={() => startTethered(name)}
          />
          <SelectableCard layout="row" icon="description" title="Edit Lr / C1 Catalog" description="Edit your existing Lr/C1 catalogs with AI" disabled />
        </Box>
      </Box>

      <Menu open={!!menuPos} position={menuPos} onClose={() => setMenuPos(null)} width={260}>
        <MenuItem
          label={`Select all · ${ticked.length} of ${MEMORY_CARDS.length}`}
          leading={<Checkbox checked={ticked.length === MEMORY_CARDS.length} indeterminate={ticked.length > 0 && ticked.length < MEMORY_CARDS.length} />}
          onClick={() => setTicked(ticked.length === MEMORY_CARDS.length ? [] : MEMORY_CARDS.map((x) => x.id))}
        />
        <MenuDivider />
        {MEMORY_CARDS.map((card) => (
          <MenuItem
            key={card.id}
            label={card.name}
            meta={plural(card.count, 'photo')}
            leading={<Checkbox checked={ticked.includes(card.id)} />}
            onClick={() => setTicked(ticked.includes(card.id) ? ticked.filter((x) => x !== card.id) : [...ticked, card.id])}
          />
        ))}
        <MenuDivider />
        <MenuItem
          icon="download"
          label={cards.length ? `Import ${plural(cards.length, 'card')} · ${plural(total, 'photo')}` : 'Select a card to import'}
          onClick={() => {
            if (!cards.length) return;
            setMenuPos(null);
            importCards(cards, albumName, addTo);
          }}
        />
        <MenuDivider />
        <MenuItem icon="folder_open" label="Choose Folder..." onClick={() => (setMenuPos(null), openFinder('copyFolder', { albumName, addTo }))} />
        <MenuItem icon="draft" label="Choose Files..." onClick={() => (setMenuPos(null), openFinder('copyFiles', { albumName, addTo }))} />
      </Menu>
    </Dialog>
  );
}
