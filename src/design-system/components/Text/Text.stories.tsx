import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { Text, type TextColor } from './Text';
import type { TextStyleName } from '../../tokens';

const meta = preview.meta({ component: Text, args: { children: 'Seaside Wedding', variant: '14-r' } });

const all: TextStyleName[] = [
  '48-sb', '36-sb', '30-sb', '20-sb', '16-sb', '14-sb', '13-sb',
  '16-r', '14-r', '13-r', '12-r',
  '14-m', '13-m', '12-m', '11-m', '10-m',
  '12-sb', '11-sb', '10-sb',
];
const colors: TextColor[] = ['full', 'primary', 'secondary', 'tertiary', 'quaternary', 'disabled', 'accent', 'error', 'success', 'warning'];

export const Default = meta.story({});
export const Muted = meta.story({ args: { color: 'tertiary', children: 'Select photos to ingest' } });
export const Truncated = meta.story({
  render: (args) => (
    <Box sx={{ width: 140 }}>
      <Text {...args} truncate>Hong Kong & New Zealand — the long trip</Text>
    </Box>
  ),
});
export const Scale = meta.story({
  render: () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {all.map((v) => (
        <Text key={v} variant={v} color="full">{v}</Text>
      ))}
    </Box>
  ),
});
export const AllColors = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      {colors.map((col) => (
        <Text key={col} {...args} color={col}>{col}</Text>
      ))}
    </Box>
  ),
});
export const Uppercase = meta.story({ args: { variant: '11-sb', uppercase: true, color: 'tertiary', children: 'Destination' } });
export const Italic = meta.story({ args: { italic: true } });
export const AsSpan = meta.story({ args: { component: 'span', variant: '12-m' } });
