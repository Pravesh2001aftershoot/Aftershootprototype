import { Box } from '@mui/material';
import { Button, Icon, radius, space, Spinner, stroke, t, textStyle, type IconName } from '../../../design-system';
import { useCurrentPhoto, useStacked } from '../../../app/store/selectors';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { CullFilterSidebar } from './CullFilterSidebar';
import { DuplicatesPanel } from './DuplicatesPanel';
import { KeyFacesGrid } from './KeyFacesGrid';

export function PanelHeading({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 28, mb: space(4) }}>
      <Box sx={{ ...textStyle('subheading-12sb'), color: t('ui-type-1') }}>{children}</Box>
      {action}
    </Box>
  );
}

/** Card that starts an AI run. */
export function RunCard({ title, body, cta, running, runningLabel, onStart, icon }: {
  title: string; body: string; cta: string; running: boolean; runningLabel: string; onStart: () => void; icon: IconName;
}) {
  return (
    <Box sx={{ p: space(16), borderRadius: radius('xl'), bgcolor: t('ui-surface-2'), border: `${stroke(2)} solid ${t('ui-edge-6')}`, display: 'flex', flexDirection: 'column', gap: space(8) }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: space(8), color: t('ui-type-0') }}>
        <Icon name={icon} size="l" filled />
        <Box sx={{ ...textStyle('heading-14sb') }}>{title}</Box>
      </Box>
      <Box sx={{ ...textStyle('body-12r'), color: t('ui-type-2') }}>{body}</Box>
      <Button variant="primary" size={32} fullWidth disabled={running} onClick={onStart} sx={{ mt: space(4) }}>
        {running ? (
          <>
            <Spinner size={12} /> {runningLabel}
          </>
        ) : (
          cta
        )}
      </Button>
    </Box>
  );
}

export function AICullingPanel() {
  const cull = useWorkspaceStore((s) => s.cull);
  const openModal = useWorkspaceStore((s) => s.openModal);
  const photo = useCurrentPhoto();
  const stacked = useStacked();

  if (cull.status !== 'complete') {
    return (
      <>
        <PanelHeading>AI Culling</PanelHeading>
        <RunCard
          icon="scissors"
          title="AI Cull"
          body="Let AI rate, select and group duplicates & key faces across the album."
          cta="Start AI Cull"
          running={cull.status === 'running'}
          runningLabel="Running…"
          onStart={() => openModal('cullSettings')}
        />
      </>
    );
  }
  return (
    <>
      {cull.mode === 'automated' ? (
        <CullFilterSidebar />
      ) : (
        <PanelHeading action={<Button variant="ghost" size={24} startIcon="arrow-clockwise" onClick={() => openModal('cullSettings')}>Restart</Button>}>AI Culling</PanelHeading>
      )}
      <KeyFacesGrid photo={photo} />
      {stacked && <DuplicatesPanel />}
    </>
  );
}
