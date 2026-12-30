/**
 * Loupe side-panel content for the active loupeTool. The shell provides the 344px
 * container (or a drawer on small screens); this renders a scrolling body + pinned footer.
 */
import { Box, ButtonBase } from '@mui/material';
import { useRef, useState } from 'react';
import { c, Icon, Menu, MenuItem, radius, space, t, textStyle } from '../../../design-system';
import { plural } from '../../../app/lib/hash';
import { useCurrentPhoto } from '../../../app/store/selectors';
import { useWorkspaceStore, type LoupeTool } from '../../../app/store/useWorkspaceStore';
import { TOOL_PREFIX } from './loupeRail';
import { useLoupeUi } from './useLoupeUi';
import { BackgroundPanel } from './tools/BackgroundPanel';
import { CropPanel } from './tools/CropPanel';
import { CullToolPanel } from './tools/CullToolPanel';
import { EditPanel } from './tools/EditPanel';
import { Histogram } from './tools/Histogram';
import { HistoryPanel } from './tools/HistoryPanel';
import { MaskingPanel } from './tools/MaskingPanel';
import { ObjectRemovalPanel } from './tools/ObjectRemovalPanel';
import { RetouchPanel } from './tools/RetouchPanel';
import { TetheringPanel } from './tools/TetheringPanel';

const WITH_HISTOGRAM: LoupeTool[] = ['editing', 'crop', 'masking'];
const WITH_FOOTER: LoupeTool[] = ['editing', 'crop', 'masking', 'retouching', 'background', 'objectRemoval'];

function Body({ tool }: { tool: LoupeTool }) {
  switch (tool) {
    case 'aiCulling': return <CullToolPanel />;
    case 'editing': return <EditPanel />;
    case 'crop': return <CropPanel />;
    case 'masking': return <MaskingPanel />;
    case 'retouching': return <RetouchPanel />;
    case 'background': return <BackgroundPanel />;
    case 'objectRemoval': return <ObjectRemovalPanel />;
    case 'history': return <HistoryPanel />;
    case 'tethering': return <TetheringPanel />;
  }
}

function SyncResetFooter({ tool }: { tool: LoupeTool }) {
  const photo = useCurrentPhoto();
  const selection = useWorkspaceStore((s) => s.selection);
  const clipboard = useWorkspaceStore((s) => s.clipboard);
  const edits = useWorkspaceStore((s) => s.edits);
  const { copyEdits, pasteEdits, resetEdits, openModal } = useWorkspaceStore.getState();
  const chevron = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState(false);
  if (!photo) return null;

  const others = selection.filter((id) => id !== photo.id);
  const prefix = TOOL_PREFIX[tool];
  const targets = selection.includes(photo.id) ? selection : [photo.id];
  const canReset = targets.some((id) => Object.keys(edits[id] ?? {}).some((k) => !prefix || k.startsWith(prefix)));
  const showPaste = !!clipboard && others.length === 0;

  const pill = {
    height: 32, px: space(12), gap: space(6), bgcolor: t('ui-surface-3'), color: t('ui-type-1'), ...textStyle('label-12m'),
    '&:hover': { bgcolor: t('ui-surface-secondary--default--hover') }, '&.Mui-disabled': { color: t('ui-type-4') },
  } as const;

  return (
    <Box sx={{ display: 'flex', gap: space(6), p: space(12), borderTop: `var(--ui-stroke-2) solid ${c('c-divider')}`, bgcolor: c('c-panel-surface') }}>
      <Box sx={{ flex: 1, display: 'flex', borderRadius: radius('lg'), overflow: 'hidden', gap: '1px' }}>
        {showPaste ? (
          <ButtonBase sx={{ ...pill, flex: 1 }} disabled={clipboard!.fromId === photo.id} onClick={() => pasteEdits([photo.id])}>
            <Icon name="clipboard" size="m" /> Paste
          </ButtonBase>
        ) : (
          <ButtonBase
            sx={{ ...pill, flex: 1 }}
            disabled={others.length === 0}
            onClick={() => {
              copyEdits();
              pasteEdits(others);
            }}
          >
            <Icon name="arrows-clockwise" size="m" /> {others.length ? `Sync ${plural(others.length, 'photo')}` : 'Sync'}
          </ButtonBase>
        )}
        <ButtonBase sx={{ ...pill, px: space(8) }} aria-label="Sync settings" onClick={() => openModal('sync', 'sync')}>
          <Icon name="gear" size="m" />
        </ButtonBase>
      </Box>
      <Box sx={{ display: 'flex', borderRadius: radius('lg'), overflow: 'hidden', gap: '1px' }}>
        <ButtonBase sx={pill} disabled={!canReset} onClick={() => resetEdits(targets, prefix)}>Reset</ButtonBase>
        <ButtonBase ref={chevron} sx={{ ...pill, px: space(6) }} aria-label="More reset options" onClick={() => setMenu(true)}>
          <Icon name="caret-up" size="m" />
        </ButtonBase>
      </Box>
      <Menu open={menu} anchorEl={chevron.current} onClose={() => setMenu(false)} width={180} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <MenuItem label="Reset All" icon="arrow-counter-clockwise" onClick={() => { resetEdits(targets); setMenu(false); }} />
      </Menu>
    </Box>
  );
}

export function LoupeSidePanel() {
  const tool = useWorkspaceStore((s) => s.loupeTool);
  const photo = useCurrentPhoto();
  const edits = useWorkspaceStore((s) => (photo ? s.edits[photo.id] : undefined));
  const draft = useLoupeUi((s) => s.draft);
  const histEdits = draft && photo && draft.photoId === photo.id ? { ...(edits ?? {}), [draft.key]: draft.value } : edits;
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, bgcolor: c('c-panel-surface') }}>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: space(12), position: 'relative' }} data-own-wheel>
        {WITH_HISTOGRAM.includes(tool) && <Histogram photo={photo} edits={histEdits} />}
        <Body tool={tool} />
        <Box sx={{ position: 'sticky', bottom: 0, height: 40, mt: '-40px', pointerEvents: 'none', background: `linear-gradient(transparent, ${c('c-panel-surface')})` }} />
      </Box>
      {WITH_FOOTER.includes(tool) && <SyncResetFooter tool={tool} />}
    </Box>
  );
}
