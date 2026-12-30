import { Box } from '@mui/material';
import { useAppStore } from '../../app/store/useAppStore';
import { selectedShown, useImportStore } from '../../app/store/useImportStore';
import { Button, IconButton, c, space, stroke } from '../../design-system';
import { AlbumCard } from './AlbumCard';
import { HomeHeader } from './HomeHeader';

/** The library: every album with its next step. */
export function HomeScreen() {
  const albums = useAppStore((s) => s.albums);
  const openAlbum = useAppStore((s) => s.openAlbum);
  const openNewAlbum = useAppStore((s) => s.openNewAlbum);
  const showToast = useAppStore((s) => s.showToast);
  const setScreen = useAppStore((s) => s.setScreen);
  const saved = useImportStore((s) => s.savedImports);
  const resume = useImportStore((s) => s.resumeImport);
  const progress = useImportStore((s) => s.progress);
  const session = useImportStore((s) => s.session);
  const parkSessionIfIdle = useImportStore((s) => s.parkSessionIfIdle);

  const ingestName = progress && session ? (session.addingTo ?? (session.albumName.trim() || 'Untitled Album')) : null;
  const ingestCount = session ? selectedShown(session).length : 0;
  const ingestOnExisting = ingestName != null && albums.some((a) => a.name === ingestName);
  const listed = albums.filter((a) => a.photoCount > 0 || a.tethered);

  const onNewAlbum = () => {
    if (progress) return showToast('Wait for the ingest to finish first');
    parkSessionIfIdle();
    openNewAlbum();
  };

  const disabled = { opacity: 0.5, pointerEvents: 'none' } as const;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--ui-surface-0)' }}>
      <HomeHeader />
      <Box
        sx={{
          display: 'flex', alignItems: 'center', gap: space(8), py: space(12), px: { xs: space(12), sm: space(20) },
          borderBottom: `${stroke(2)} solid ${c('c-divider')}`, flexWrap: 'wrap',
        }}
      >
        <IconButton icon="squares-four" label="Grid view" isActive size="sm" />
        <Box inert sx={{ display: 'flex', alignItems: 'center', gap: space(8), ...disabled }}>
          <IconButton icon="list-bullets" label="List view" size="sm" tooltip={false} />
          <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>
            <Button variant="text" size="sm" suffixIcon="caret-down">Date Created</Button>
          </Box>
        </Box>
        <Box sx={{ flex: 1 }} />
        <Box inert sx={{ display: 'flex', alignItems: 'center', gap: space(4), ...disabled }}>
          <IconButton icon="magnifying-glass" label="Search albums" size="sm" tooltip={false} />
          <IconButton icon="trash" label="Deleted albums" size="sm" tooltip={false} />
        </Box>
        <Button variant="primary" size="sm" prefixIcon="plus" onClick={onNewAlbum}>New Album</Button>
      </Box>
      <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: space(12), sm: space(20) } }}>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: space(12), sm: space(20) },
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(auto-fill, minmax(240px, 1fr))' },
          }}
        >
          {ingestName && !ingestOnExisting && (
            <AlbumCard
              name={ingestName}
              cover={session?.sources[0]?.photos[0]?.thumb}
              count={ingestCount}
              state="ingesting"
              progress={progress ?? undefined}
              onOpen={() => setScreen('copy')}
            />
          )}
          {saved.map((s) => (
            <AlbumCard key={`saved-${s.id}`} name={s.name} cover={s.cover} count={s.count} state="continue" onOpen={() => resume(s.id)} />
          ))}
          {listed.map((a) => {
            const ingesting = ingestOnExisting && a.name === ingestName;
            return (
              <AlbumCard
                key={a.name}
                name={a.name}
                cover={a.cover || undefined}
                count={a.tethered ? a.captures ?? 0 : a.photoCount}
                state={ingesting ? 'ingesting' : a.tethered ? 'edit' : 'cull'}
                progress={ingesting ? progress ?? undefined : undefined}
                onOpen={() => (ingesting ? setScreen('copy') : openAlbum(a.name, a.tethered ? 'edit' : 'cull'))}
              />
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
