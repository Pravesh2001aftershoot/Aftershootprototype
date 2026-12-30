import { Box } from '@mui/material';
import { c, IconButton, SegmentedTabs, space, stroke } from '../../../design-system';
import { useWorkspaceStore, type View } from '../../../app/store/useWorkspaceStore';
import { FilterBar } from './FilterBar';

/** 40px bar above the photo in Grid, Loupe and Survey: view switch · Sort · filters. */
export function ViewBar() {
  const view = useWorkspaceStore((s) => s.view);
  const tab = useWorkspaceStore((s) => s.tab);
  const cullDone = useWorkspaceStore((s) => s.cull.status === 'complete');
  const setView = useWorkspaceStore((s) => s.setView);
  return (
    <Box
      sx={{
        height: 40, flexShrink: 0, display: 'flex', alignItems: 'center', gap: space(8), px: space(8),
        backgroundColor: c('c-canvas-surface'), borderBottom: `${stroke(2)} solid ${c('c-divider')}`, minWidth: 0,
      }}
    >
      {tab !== 'tether' && (
        <SegmentedTabs<View>
          variant="icon"
          ariaLabel="View"
          value={view}
          onChange={setView}
          options={[
            { value: 'grid', icon: 'squares-four', tooltip: 'Grid view', shortcut: 'G' },
            { value: 'loupe', icon: 'square', tooltip: 'Loupe view', shortcut: 'L' },
            { value: 'survey', icon: 'columns', tooltip: 'Survey mode', shortcut: 'N', hidden: !(tab === 'cull' && cullDone) },
          ]}
        />
      )}
      <IconButton icon="arrows-down-up" label="Sort" size="sm" />
      <Box
        sx={{
          flex: 1, minWidth: 0, display: 'flex', justifyContent: 'flex-end', overflowX: 'auto', overflowY: 'hidden',
          scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        <FilterBar />
      </Box>
    </Box>
  );
}
