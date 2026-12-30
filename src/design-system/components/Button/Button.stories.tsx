import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { expect, fn } from 'storybook/test';
import { Button } from './Button';

const meta = preview.meta({
  component: Button,
  args: { children: 'New Album', onClick: fn() },
});

export const Primary = meta.story({
  args: { variant: 'primary', startIcon: 'add' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /new album/i }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});
export const Secondary = meta.story({ args: { variant: 'secondary', children: 'Cancel' } });
export const Ghost = meta.story({ args: { variant: 'ghost', children: 'Clear' } });
export const Negative = meta.story({ args: { variant: 'negative', children: 'Delete 3 photos', startIcon: 'delete' } });
export const Sizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      {([24, 28, 32, 40] as const).map((s) => (
        <Button key={s} {...args} size={s} variant="primary">Height {s}</Button>
      ))}
    </Box>
  ),
});
export const WithIcons = meta.story({ args: { variant: 'secondary', startIcon: 'ios_share', endIcon: 'keyboard_arrow_down', children: 'Export' } });
export const Loading = meta.story({ args: { variant: 'primary', loading: true, children: 'Editing…' } });
export const Disabled = meta.story({
  args: { variant: 'primary', disabled: true, children: 'Create Album' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /create album/i })).toBeDisabled();
  },
});
export const FullWidth = meta.story({ args: { variant: 'primary', fullWidth: true, children: 'Start AI Cull' } });
