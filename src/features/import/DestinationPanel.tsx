import { Box, ButtonBase } from '@mui/material';
import { WORKING_DIRS } from '../../app/data/mockImport';
import { useAppStore } from '../../app/store/useAppStore';
import {
  ORGANIZE_LABELS, RENAME_LABELS, pendingSelected, renameFile, useImportStore, type DestinationSettings, type Organize, type RenamePattern,
} from '../../app/store/useImportStore';
import { Banner, Button, MenuItem, Select, Switch, Text, TextField, Tooltip, space, t, textStyle } from '../../design-system';

const dirOptions = WORKING_DIRS.map((d) => ({ value: d, label: d, icon: 'folder' as const }));

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(6) }}>
      <Text variant="label-12m" color="ui-type-2">{label}</Text>
      {children}
    </Box>
  );
}

function DestinationForm() {
  const d = useImportStore((s) => s.destination);
  const set = useImportStore((s) => s.setDestination);
  const counter = useImportStore((s) => s.renameCounter);
  const last = useImportStore((s) => s.lastSettings);
  const setEditing = useImportStore((s) => s.setEditingDestination);
  const toast = useAppStore((s) => s.showToast);
  const chooseFolder = <MenuItem label="Choose Folder..." icon="folder-open" onClick={() => toast('Opens a system folder picker')} />;
  const example = d.renameText.trim() || d.renamePattern !== 'number-text' ? d : { ...d, renameText: 'Mara-Wedding' };
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(16) }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="subheading-11sb" color="ui-type-3">Destination</Text>
        {last && (
          <ButtonBase onClick={() => setEditing(false)} sx={{ ...textStyle('label-12m'), color: t('ui-type-accent'), textDecoration: 'underline', textUnderlineOffset: 3 }}>
            Use Last Settings
          </ButtonBase>
        )}
      </Box>
      <Field label="Working Directory">
        <Select fullWidth value={d.workingDir} options={dirOptions} onChange={(v) => set({ workingDir: v })} footer={chooseFolder} />
      </Field>
      <Field label="Organize">
        <Select<Organize> fullWidth value={d.organize} onChange={(v) => set({ organize: v })} options={(Object.keys(ORGANIZE_LABELS) as Organize[]).map((k) => ({ value: k, label: ORGANIZE_LABELS[k] }))} />
      </Field>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(8) }}>
        <Switch checked={d.subfolderOn} onChange={(v) => set({ subfolderOn: v })} label="Create Subfolder" labelPlacement="start" />
        {d.subfolderOn && <TextField fullWidth value={d.subfolder} onChange={(e) => set({ subfolder: e.target.value })} inputProps={{ 'aria-label': 'Subfolder name' }} />}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(8) }}>
        <Switch checked={d.backupOn} onChange={(v) => set({ backupOn: v })} label="Create Backup" labelPlacement="start" />
        {d.backupOn && <Select fullWidth value={d.backupDir} options={dirOptions} onChange={(v) => set({ backupDir: v })} footer={chooseFolder} />}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(8) }}>
        <Switch checked={d.renameOn} onChange={(v) => set({ renameOn: v })} label="Rename Photos" labelPlacement="start" />
        {d.renameOn && (
          <>
            <Select<RenamePattern> fullWidth value={d.renamePattern} onChange={(v) => set({ renamePattern: v })} options={(Object.keys(RENAME_LABELS) as RenamePattern[]).map((k) => ({ value: k, label: RENAME_LABELS[k] }))} />
            <Box sx={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: space(8) }}>
              <TextField label="Start at" value={d.renameStart} inputProps={{ inputMode: 'numeric' }} onChange={(e) => set({ renameStart: e.target.value.replace(/\D/g, '').slice(0, 6) })} />
              <TextField label="Text" placeholder="e.g. Mara-Wedding" value={d.renameText} onChange={(e) => set({ renameText: e.target.value.replace(/\s/g, '-') })} />
            </Box>
            <Text variant="body-12r" color="ui-type-3">
              Ex: {renameFile(example, counter, 'DSC_1000.NEF')}, {renameFile(example, counter + 1, 'DSC_1001.NEF')}
            </Text>
          </>
        )}
      </Box>
    </Box>
  );
}

function SummaryRow({ label, value, onClick }: { label: string; value: string; onClick?: () => void }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(2) }}>
      <Text variant="body-12r" color="ui-type-3">{label}</Text>
      {onClick ? (
        <ButtonBase onClick={onClick} sx={{ justifyContent: 'flex-start', ...textStyle('body-13r'), color: t('ui-type-1'), textAlign: 'left', '&:hover': { textDecoration: 'underline' } }}>{value}</ButtonBase>
      ) : (
        <Text variant="body-13r" color="ui-type-1">{value}</Text>
      )}
    </Box>
  );
}

function DestinationSummary({ last }: { last: DestinationSettings }) {
  const setEditing = useImportStore((s) => s.setEditingDestination);
  const hasPending = useImportStore((s) => (s.session ? pendingSelected(s.session).length > 0 : false));
  const toast = useAppStore((s) => s.showToast);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: space(12) }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="subheading-11sb" color="ui-type-3">Last Used Settings</Text>
        <Tooltip title={hasPending ? '' : 'Add a source to change Ingest Settings'}>
          <span><Button size={24} variant="secondary" disabled={!hasPending} onClick={() => setEditing(true)}>Change</Button></span>
        </Tooltip>
      </Box>
      <SummaryRow label="Working Directory" value={last.workingDir + (last.subfolderOn && last.subfolder ? `/${last.subfolder}` : '')} onClick={() => toast('Opens the working directory in Finder')} />
      <SummaryRow label="Organize" value={ORGANIZE_LABELS[last.organize]} />
      {last.backupOn && <SummaryRow label="Backup" value={last.backupDir} onClick={() => toast('Opens the backup directory in Finder')} />}
      <SummaryRow label="Rename" value={last.renameOn ? `${RENAME_LABELS[last.renamePattern]} · from ${last.renameStart}` : 'Original names'} />
    </Box>
  );
}

/** Right panel (copy mode only): destination form, or Last Used Settings after an ingest. */
export function DestinationPanel() {
  const editing = useImportStore((s) => s.editingDestination);
  const last = useImportStore((s) => s.lastSettings);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <Box sx={{ flex: 1, overflowY: 'auto', p: space(16) }}>{editing || !last ? <DestinationForm /> : <DestinationSummary last={last} />}</Box>
      <Box sx={{ p: space(12) }}>
        <Banner title="Using multiple memory cards?" body="You can add and ingest cards one by one into the same album." icon="sim-card" />
      </Box>
    </Box>
  );
}
