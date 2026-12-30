import { Box } from '@mui/material';
import { useEffect, useState } from 'react';
import { GENRES, type Genre } from '../../app/data/albums';
import { selectedShown, useImportStore } from '../../app/store/useImportStore';
import type { Section } from '../../app/store/useAppStore';
import { plural } from '../../app/lib/hash';
import { Button, Dialog, Select, SelectableCard, Switch, Text, space, type IconName } from '../../design-system';

type Mode = Section | 'oneclick';
const MODES: { value: Mode; title: string; icon: IconName; aria: string; brand?: boolean }[] = [
  { value: 'cull', title: 'Cull', icon: 'scissors', aria: 'Cull — Pick the keepers' },
  { value: 'edit', title: 'Edit', icon: 'sliders-horizontal', aria: 'Edit — Apply your AI style' },
  { value: 'retouch', title: 'Retouch', icon: 'user-focus', aria: 'Retouch — Polish skin and remove distractions' },
  { value: 'oneclick', title: 'One Click', icon: 'lightning', aria: 'One Click — Cull, edit, retouch and export in one go', brand: true },
];

/** Last step for a new album: genre and where to start. */
export function CreateAlbumDialog() {
  const open = useImportStore((s) => s.createAlbumOpen);
  const session = useImportStore((s) => s.session);
  const close = useImportStore((s) => s.closeCreateAlbum);
  const finish = useImportStore((s) => s.finishAlbum);
  const [genre, setGenre] = useState<Genre | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [rated, setRated] = useState(false);
  const [locked, setLocked] = useState(true);

  useEffect(() => {
    if (open) {
      setGenre(null);
      setMode(null);
    }
  }, [open]);

  const count = session ? selectedShown(session).length : 0;

  return (
    <Dialog
      open={open && !!session}
      onClose={close}
      width="compact"
      title={<Box component="span" sx={{ display: 'inline-flex', alignItems: 'baseline', gap: space(8) }}>Create Album <Text variant="body-13r" color="ui-type-3">{plural(count, 'photo')}</Text></Box>}
      footer={
        <Button variant="primary" size={32} disabled={!genre || !mode} onClick={() => genre && mode && finish(genre, mode)}>
          Create Album
        </Button>
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(20), pt: space(4) }}>
        <Select<Genre>
          label="Genre"
          fullWidth
          size={32}
          placeholder="Select a genre"
          value={genre}
          onChange={setGenre}
          options={GENRES.map((g) => ({ value: g.value, label: g.label, icon: g.icon }))}
        />
        <Box>
          <Text variant="label-12m" color="ui-type-2" component="div" sx={{ mb: space(8) }}>What do you want to do</Text>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: space(8) }}>
            {MODES.map((m) => (
              <Box key={m.value} sx={{ height: 92, display: 'flex' }}>
                <SelectableCard icon={m.icon} title={m.title} brand={m.brand} ariaLabel={m.aria} selected={mode === m.value} onClick={() => setMode(m.value)} />
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(10) }}>
          <Text variant="label-12m" color="ui-type-2">Auto Flag photos that are:</Text>
          <Switch checked={rated} onChange={setRated} label="Rated" labelPlacement="start" />
          <Switch checked={locked} onChange={setLocked} label="Locked" labelPlacement="start" />
        </Box>
      </Box>
    </Dialog>
  );
}
