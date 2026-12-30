import { Box } from '@mui/material';
import { c, space } from '../../../design-system';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { AICullingPanel } from './AICullingPanel';
import { AIEditingPanel } from './AIEditingPanel';
import { AIRetouchingPanel } from './AIRetouchingPanel';

/** Grid side panel content (344px slot provided by the workspace shell). */
export function RailPanel() {
  const rail = useWorkspaceStore((s) => s.gridRail);
  return (
    <Box sx={{ height: '100%', overflowY: 'auto', p: space(12), bgcolor: c('c-panel-surface') }}>
      {rail === 'aiCulling' && <AICullingPanel />}
      {rail === 'aiEditing' && <AIEditingPanel />}
      {rail === 'aiRetouching' && <AIRetouchingPanel />}
    </Box>
  );
}
