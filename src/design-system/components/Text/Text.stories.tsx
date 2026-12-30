import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { Text } from './Text';
import type { TextStyleName } from '../../tokens';

const meta = preview.meta({ component: Text, args: { children: 'Seaside Wedding', variant: 'body-14r' } });

const all: TextStyleName[] = [
  'heading-48sb', 'heading-36sb', 'heading-30sb', 'heading-20sb', 'heading-16sb', 'heading-14sb', 'heading-13sb',
  'body-16r', 'body-14r', 'body-13r', 'body-12r',
  'label-14m', 'label-13m', 'label-12m', 'label-11m', 'label-10m',
  'subheading-12sb', 'subheading-11sb',
];

export const Default = meta.story({});
export const Muted = meta.story({ args: { color: 'ui-type-3', children: 'Select photos to ingest' } });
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
        <Text key={v} variant={v} color="ui-type-0">{v}</Text>
      ))}
    </Box>
  ),
});
