import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Slider, SliderRow } from './Slider';

const meta = preview.meta({ component: Slider, args: { value: 50, onChange: fn(), 'aria-label': 'Tile size' } });

export const Default = meta.story({ render: (args) => <Box sx={{ width: 240 }}><Slider {...args} /></Box> });
export const Small = meta.story({ args: { size: 'small' }, render: (args) => <Box sx={{ width: 240 }}><Slider {...args} /></Box> });
export const Disabled = meta.story({ args: { disabled: true }, render: (args) => <Box sx={{ width: 240 }}><Slider {...args} /></Box> });
export const Accent = meta.story({ args: { accent: true, value: 70 }, render: (args) => <Box sx={{ width: 240 }}><Slider {...args} /></Box> });
export const FromCentre = meta.story({
  args: { min: -100, max: 100, origin: 0, value: -36 },
  render: (args) => <Box sx={{ width: 240 }}><Slider {...args} /></Box>,
});

function Row(props: Partial<React.ComponentProps<typeof SliderRow>> & { initial: number }) {
  const { initial, ...rest } = props;
  const [v, setV] = useState(initial);
  return <SliderRow label="Exposure" {...rest} value={v} onChange={setV} />;
}

export const EditingRows = meta.story({
  render: () => (
    <Box sx={{ width: 320, display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Row label="Temperature" initial={5600} min={2000} max={10000} step={50} defaultValue={5000}
        gradient="linear-gradient(90deg, #3b82f6, #e2e2e2, #f59e0b)" format={(v) => String(v)} />
      <Row label="Tint" initial={10} defaultValue={10} gradient="linear-gradient(90deg, #22c55e, #e2e2e2, #d946ef)" />
      <Row label="Exposure" initial={24} />
      <Row label="Highlights" initial={-36} />
      <Row label="Shadows" initial={0} focused />
      <Row label="Detail" initial={0} disabled />
    </Box>
  ),
});
