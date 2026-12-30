import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { fn } from 'storybook/test';
import { Icon } from '../Icon/Icon';
import { RatingChip } from '../RatingChip/RatingChip';
import { Tag } from '../Tag/Tag';
import { PhotoTile } from './PhotoTile';

const footer = (
  <>
    <Icon name="star" size="m" />
    <RatingChip value={4} />
    <Icon name="flag" size="m" filled />
  </>
);

const meta = preview.meta({
  component: PhotoTile,
  args: {
    src: 'https://picsum.photos/seed/as-wedding-3/480/320',
    name: 'DSC03014.ARW',
    footer,
    headerEnd: <Tag backgroundStyle="color" size="xs" prefixIcon="stack">3</Tag>,
    onClick: fn(),
    onDoubleClick: fn(),
  },
  render: (args) => <Box sx={{ width: 260 }}><PhotoTile {...args} /></Box>,
});

export const Default = meta.story({});
export const Current = meta.story({ args: { selection: 'current' } });
export const Selected = meta.story({ args: { selection: 'selected' } });
export const Portrait = meta.story({ args: { src: 'https://picsum.photos/seed/as-wedding-2/320/480', headerEnd: undefined } });
export const Edited = meta.story({ args: { filter: 'brightness(1.15) saturate(1.2)', headerEnd: <Tag backgroundStyle="color" size="xs" prefixIcon="palette">Edited</Tag> } });
export const Dense = meta.story({ args: { dense: true } });
export const States = meta.story({
  render: (args) => (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 220px)' }}>
      <PhotoTile {...args} selection="none" />
      <PhotoTile {...args} selection="selected" />
      <PhotoTile {...args} selection="current" />
    </Box>
  ),
});
