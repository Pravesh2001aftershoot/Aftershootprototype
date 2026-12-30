import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { expect, fn } from 'storybook/test';
import { IconButton } from './IconButton';

const meta = preview.meta({
  component: IconButton,
  args: { icon: 'home', label: 'Home', onClick: fn() },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Home' }));
    await expect(args.onClick).toHaveBeenCalled();
  },
});
export const Selected = meta.story({ args: { icon: 'content_cut', label: 'AI Culling', selected: true, size: 36 } });
export const WithShortcut = meta.story({ args: { icon: 'grid_view', label: 'Grid view', shortcut: 'G' } });
export const Sizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      {([20, 24, 28, 32, 36] as const).map((s) => (
        <IconButton key={s} {...args} size={s} label={`Size ${s}`} />
      ))}
    </Box>
  ),
});
export const Disabled = meta.story({ args: { disabled: true, tooltip: false } });
