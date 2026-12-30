import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { expect } from 'storybook/test';
import { Kbd, type KbdSize } from './Kbd';

const SIZES: KbdSize[] = ['default', 'xs', 'sm', 'md', 'lg'];

const meta = preview.meta({
  component: Kbd,
  args: { children: '⌘Z' },
  argTypes: { size: { control: 'select', options: SIZES }, color: { control: 'inline-radio', options: ['default', 'inverted'] } },
});
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('⌘Z')).toBeVisible();
  },
});
export const Inverted = meta.story({ args: { color: 'inverted', children: 'L' } });
export const Sizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      {SIZES.map((s) => <Kbd key={s} {...args} size={s} />)}
    </Box>
  ),
});
export const CustomIcon = meta.story({ args: { icon: 'arrow-left', children: undefined } });
export const Square = meta.story({ args: { isHug: false, children: 'G', size: 'sm' } });
