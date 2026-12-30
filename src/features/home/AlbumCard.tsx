import { Box, ButtonBase } from '@mui/material';
import {
  Button, Icon, Spinner, Tag, Text, c, radius, space, stroke, t, textStyle,
} from '../../design-system';

export type AlbumCardState = 'cull' | 'edit' | 'continue' | 'ingesting';

export interface AlbumCardProps {
  name: string;
  cover?: string;
  count: number;
  state: AlbumCardState;
  progress?: { done: number; total: number };
  onOpen: () => void;
}

const LABEL: Record<Exclude<AlbumCardState, 'ingesting'>, string> = { cull: 'Cull Now', edit: 'Edit Now', continue: 'Continue' };

/** Album card on Home: 257:169 cover with count badge, name, and its next-step action. */
export function AlbumCard({ name, cover, count, state, progress, onOpen }: AlbumCardProps) {
  const ingesting = state === 'ingesting';
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(8), minWidth: 0 }}>
      <ButtonBase
        onClick={onOpen}
        aria-label={`Open ${name}`}
        sx={{
          position: 'relative', width: '100%', aspectRatio: '257 / 169', borderRadius: radius('lg'), overflow: 'hidden',
          backgroundColor: t('ui-surface-2'), outline: `${stroke(2)} solid transparent`, transition: 'outline-color .25s',
          '&:hover': { outlineColor: t('ui-edge-4') },
        }}
      >
        {cover ? (
          <Box component="img" src={cover} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space(6), color: t('ui-type-3') }}>
            <Icon name="image" size="xl" />
            <Text variant="12-m" color="tertiary">Add Photos</Text>
          </Box>
        )}
        <Box sx={{ position: 'absolute', top: space(8), left: space(8) }}>
          <Tag prefixIcon="images">{count}</Tag>
        </Box>
        {ingesting && (
          <Box sx={{ position: 'absolute', inset: 0, backgroundColor: t('ui-surface-transparent--overlay0'), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: space(12) }}>
            <Spinner size={48} />
            <Text variant="12-m" color="primary">Ingesting in progress</Text>
          </Box>
        )}
      </ButtonBase>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), minWidth: 0 }}>
        <Text variant="13-m" color="primary" truncate sx={{ flex: 1 }} title={name}>{name}</Text>
        {ingesting ? (
          <Text variant="12-r" color="secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {progress ? `${progress.done} / ${progress.total}` : ''}
          </Text>
        ) : state === 'continue' ? (
          <Button size="xs" variant="secondary" onClick={onOpen}>Continue</Button>
        ) : (
          <Box sx={{ display: 'inline-flex', borderRadius: radius('lg'), overflow: 'hidden', gap: '1px', backgroundColor: c('c-divider') }}>
            <Button size="xs" variant="secondary" onClick={onOpen} sx={{ borderRadius: 0 }}>{LABEL[state]}</Button>
            <ButtonBase
              aria-label="More actions"
              sx={{ width: 22, backgroundColor: c('c-button-secondary-surface'), color: c('c-button-secondary-type'), ...textStyle('12-m'), '&:hover': { backgroundColor: c('c-button-secondary-surface-hover') } }}
            >
              <Icon name="caret-down" size="m" />
            </ButtonBase>
          </Box>
        )}
      </Box>
    </Box>
  );
}
