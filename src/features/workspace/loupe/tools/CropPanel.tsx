/** Crop & Rotate: aspect ratio, straighten, rotate 90° and flip. The crop frame is drawn on the canvas. */
import { Box } from '@mui/material';
import { Button, PanelSection, SegmentedTabs, space } from '../../../../design-system';
import { useWorkspaceStore } from '../../../../app/store/useWorkspaceStore';
import { EditSlider } from '../EditSlider';

const RATIOS = ['original', '1:1', '4:5', '2:3', '16:9'] as const;

export function CropPanel() {
  const id = useWorkspaceStore((s) => s.currentId);
  const edits = useWorkspaceStore((s) => s.edits[s.currentId]);
  const setEdit = useWorkspaceStore((s) => s.setEdit);
  const ratio = (edits?.['crop:ratio'] as string) ?? 'original';
  const rotation = (edits?.['crop:rotation'] as number) ?? 0;
  const rotate = (deg: number) => {
    const next = ((((rotation + deg + 180) % 360) + 360) % 360) - 180;
    setEdit([id], 'crop:rotation', next || undefined, `Rotate : ${deg > 0 ? 'Right' : 'Left'}`);
  };
  return (
    <Box>
      <PanelSection title="Aspect Ratio">
        <SegmentedTabs
          value={ratio as (typeof RATIOS)[number]}
          onChange={(v) => setEdit([id], 'crop:ratio', v === 'original' ? undefined : v, `Crop : ${v}`)}
          size="s"
          fullWidth
          options={RATIOS.map((r) => ({ value: r, label: r === 'original' ? 'Original' : r }))}
        />
      </PanelSection>
      <PanelSection title="Straighten">
        <EditSlider editKey="crop:rotation" label="Angle" min={-45} max={45} step={0.5} format={(v) => `${v}°`} />
      </PanelSection>
      <PanelSection title="Rotate & Flip" last>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: space(6) }}>
          <Button prefixIcon="arrow-counter-clockwise" onClick={() => rotate(-90)}>Left</Button>
          <Button prefixIcon="arrow-clockwise" onClick={() => rotate(90)}>Right</Button>
          <Button prefixIcon="flip-horizontal" onClick={() => setEdit([id], 'crop:flip', edits?.['crop:flip'] === 1 ? undefined : 1, 'Flip Horizontal')}>Flip</Button>
        </Box>
      </PanelSection>
    </Box>
  );
}
