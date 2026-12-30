import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { Icon } from './Icon';

const meta = preview.meta({ component: Icon, args: { name: 'photo_library' } });

export const Default = meta.story({});
export const Filled = meta.story({ args: { filled: true, name: 'star' } });
export const Sizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
      {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
        <Icon key={s} {...args} size={s} />
      ))}
    </Box>
  ),
});
export const Common = meta.story({
  render: () => (
    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
      {['search', 'settings', 'add', 'notifications', 'grid_view', 'view_list', 'more_horiz', 'check_circle', 'flag', 'content_cut', 'tune', 'close', 'home'].map((n) => (
        <Icon key={n} name={n} size="lg" />
      ))}
    </Box>
  ),
});
