import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { Tag } from './Tag';

const meta = preview.meta({ component: Tag, args: { children: '144' } });
export const Neutral = meta.story({});
export const Success = meta.story({ args: { tone: 'success', children: 'Recommended' } });
export const Info = meta.story({ args: { tone: 'info', children: 'New' } });
export const Warning = meta.story({ args: { tone: 'warning', children: 'Beta' } });
export const Count = meta.story({ args: { tone: 'count', icon: 'photo_library', children: '232' } });
export const Brand = meta.story({ args: { tone: 'brand', children: 'FOUNDERS' } });
export const Compact = meta.story({ args: { size: 16, children: 'RAW' } });
export const AllTones = meta.story({
  render: () => (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {(['neutral', 'success', 'info', 'warning', 'count', 'brand'] as const).map((t) => (
        <Tag key={t} tone={t}>{t}</Tag>
      ))}
    </Box>
  ),
});
