import { Box } from '@mui/material';
import { useMemo, useState } from 'react';
import { Button, Checkbox, PanelSection, Select, space, t, Tag, textStyle } from '../../../design-system';
import { useWorkspaceStore } from '../../../app/store/useWorkspaceStore';
import { PanelHeading } from './AICullingPanel';
import { PersonAvatar, personName } from './people';

const OBJECTS = [
  ['Exit Signs', 30], ['Fire Alarms', 80], ['Fire Extinguishers', 3], ['Sockets', 40], ['Thermostats', 8], ['Garbage Cans', 3],
] as const;

/** AI Retouching side panel. Visual only: there is no run button (as in the original). */
export function AIRetouchingPanel() {
  const photos = useWorkspaceStore((s) => s.photos);
  const [preset, setPreset] = useState('natural');
  const [objects, setObjects] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  // People counts here are distinct pictures, so they differ from the People filter.
  const people = useMemo(() => {
    const m = new Map<number, Set<number>>();
    for (const p of photos) for (const x of p.people) (m.get(x) ?? m.set(x, new Set()).get(x)!).add(p.image);
    return [...m.entries()].map(([x, s]) => [x, s.size] as const).sort((a, b) => b[1] - a[1]);
  }, [photos]);
  const shown = showAll ? people : people.slice(0, 4);

  return (
    <>
      <PanelHeading>AI Retouching</PanelHeading>
      <PanelSection title="Presets">
        <Select
          label="Retouch Preset"
          fullWidth
          value={preset}
          onChange={setPreset}
          options={[{ value: 'student', label: 'Student Portraits' }, { value: 'natural', label: 'Natural Retouch' }, { value: 'glow', label: 'Soft Glow' }]}
        />
      </PanelSection>
      <PanelSection title="Subject Sync" adornment={<Tag size="xs" variant="info" backgroundStyle="color">New</Tag>}>
        <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>Apply presets on subjects identified across the entire album</Box>
        {shown.map(([x, n]) => (
          <Box key={x} sx={{ display: 'flex', alignItems: 'center', gap: space(8), minHeight: 32 }}>
            <PersonAvatar person={x} size={28} />
            <Box sx={{ flex: 1, ...textStyle('12-r'), color: t('ui-type-1') }}>{personName(x)}</Box>
            <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>{n} photos</Box>
          </Box>
        ))}
        {people.length > 4 && (
          <Button variant="text" size="xs" onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'Show less' : `+${people.length - 4} More`}
          </Button>
        )}
        {people.length === 0 && <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>No subjects found.</Box>}
      </PanelSection>
      <PanelSection title="Smart Object Removal" adornment={<Tag size="xs" variant="warning" backgroundStyle="color">Beta</Tag>} last>
        <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>
          Smart object detection will automatically identify and remove distractions you select
        </Box>
        {OBJECTS.map(([name, count]) => (
          <Box key={name} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 28 }}>
            <Checkbox
              checked={objects.includes(name)}
              onChange={() => setObjects((o) => (o.includes(name) ? o.filter((x) => x !== name) : [...o, name]))}
              label={name}
            />
            <Box sx={{ ...textStyle('12-r'), color: t('ui-type-3') }}>{count}</Box>
          </Box>
        ))}
      </PanelSection>
    </>
  );
}
