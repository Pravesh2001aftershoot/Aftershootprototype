/** History of the current photo: newest first, undone steps struck through, ending with "Original". */
import { Box, ButtonBase } from '@mui/material';
import { Button, c, radius, space, t, textStyle, Tooltip } from '../../../../design-system';
import { useWorkspaceStore, type HistoryStep } from '../../../../app/store/useWorkspaceStore';

export function HistoryPanel() {
  const id = useWorkspaceStore((s) => s.currentId);
  const undoStack = useWorkspaceStore((s) => s.undoStack);
  const redoStack = useWorkspaceStore((s) => s.redoStack);
  const { undo, redo } = useWorkspaceStore.getState();
  const touches = (st: HistoryStep) => st.effects.some((e) => e.photoId === id);

  const done = undoStack.map((st, i) => ({ st, i })).filter(({ st }) => touches(st)).reverse();
  const undone = redoStack.filter(touches);

  /** Walk album undo/redo until the clicked step is the latest one. */
  const goTo = (index: number) => {
    const n = useWorkspaceStore.getState().undoStack.length - 1 - index;
    for (let k = 0; k < n; k++) undo();
  };

  const row = (label: string, detail: string | undefined, state: 'current' | 'past' | 'undone', onClick?: () => void) => (
    <ButtonBase
      disabled={!onClick}
      onClick={onClick}
      sx={{
        width: '100%', justifyContent: 'flex-start', flexDirection: 'column', alignItems: 'flex-start', px: space(10), py: space(6), borderRadius: radius('md'),
        bgcolor: state === 'current' ? c('c-tile-surface-selected') : 'transparent',
        color: state === 'undone' ? t('ui-type-4') : state === 'current' ? t('ui-type-0') : t('ui-type-2'),
        textDecoration: state === 'undone' ? 'line-through' : 'none',
        '&:hover': { bgcolor: onClick ? c('c-tile-surface-hover') : undefined },
        '&.Mui-disabled': { color: state === 'undone' ? t('ui-type-4') : t('ui-type-0') },
      }}
    >
      <Box sx={{ ...textStyle('12-m') }}>{label}</Box>
      {detail && <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>{detail}</Box>}
    </ButtonBase>
  );

  return (
    <Box sx={{ py: space(8), display: 'flex', flexDirection: 'column', gap: '2px' }}>
      <Box sx={{ ...textStyle('11-sb', { uppercase: true }), color: c('c-panel-section-title'), px: space(4), pb: space(6) }}>History</Box>
      {undone.length > 0 && (
        <Box sx={{ mb: space(6) }}>
          <Button size="xs" prefixIcon="arrow-u-up-right" onClick={() => undone.forEach(() => redo())}>Back to latest</Button>
        </Box>
      )}
      {[...undone].map((st, i) => (
        <Tooltip key={`u${i}`} title="Undone — press ⇧⌘Z to redo">
          <Box>{row(st.label, st.detail, 'undone')}</Box>
        </Tooltip>
      ))}
      {done.map(({ st, i }, k) => <Box key={i}>{row(st.label, st.detail, k === 0 ? 'current' : 'past', k === 0 ? undefined : () => goTo(i))}</Box>)}
      {row('Original', undefined, done.length === 0 ? 'current' : 'past', done.length ? () => goTo(done[done.length - 1].i - 1) : undefined)}
    </Box>
  );
}
