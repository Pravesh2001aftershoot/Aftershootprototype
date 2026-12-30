import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { expect, fn } from 'storybook/test';
import { Button, type ButtonSize, type ButtonVariant } from './Button';

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'outlined', 'text', 'negative', 'hyperlink'];
const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg'];

const meta = preview.meta({
  component: Button,
  args: { children: 'New Album', onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'select', options: SIZES },
  },
});

export const Primary = meta.story({
  args: { variant: 'primary', prefixIcon: 'plus' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /new album/i }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});
export const Secondary = meta.story({ args: { variant: 'secondary', children: 'Cancel' } });
export const Outlined = meta.story({ args: { variant: 'outlined', children: 'Change' } });
export const Text = meta.story({ args: { variant: 'text', children: 'Clear' } });
export const Negative = meta.story({ args: { variant: 'negative', children: 'Delete 3 photos', prefixIcon: 'trash' } });
export const Hyperlink = meta.story({ args: { variant: 'hyperlink', children: 'Learn more' } });

export const ExtraSmall = meta.story({ args: { variant: 'primary', size: 'xs' } });
export const Small = meta.story({ args: { variant: 'primary', size: 'sm' } });
export const Medium = meta.story({ args: { variant: 'primary', size: 'md' } });
export const Large = meta.story({ args: { variant: 'primary', size: 'lg' } });

export const AllSizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      {SIZES.map((s) => (
        <Button key={s} {...args} size={s} variant="primary">Size {s}</Button>
      ))}
    </Box>
  ),
});

/** Every variant in its default, active (`isActive`) and disabled state. */
export const AllVariants = meta.story({
  render: (args) => (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', gap: 1.5, alignItems: 'center' }}>
      {VARIANTS.flatMap((v) => [
        <Button key={`${v}-d`} {...args} variant={v}>{v}</Button>,
        <Button key={`${v}-a`} {...args} variant={v} isActive>{v} active</Button>,
        <Button key={`${v}-x`} {...args} variant={v} disabled>{v} disabled</Button>,
      ])}
    </Box>
  ),
});

export const Active = meta.story({
  args: { variant: 'text', isActive: true, children: 'Filters' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /filters/i })).toHaveAttribute('aria-pressed', 'true');
  },
});
export const WithPrefixIcon = meta.story({ args: { variant: 'secondary', prefixIcon: 'export', children: 'Export' } });
export const WithSuffixIcon = meta.story({ args: { variant: 'secondary', suffixIcon: 'caret-down', children: 'Sort' } });
export const WithBothIcons = meta.story({ args: { variant: 'secondary', prefixIcon: 'export', suffixIcon: 'caret-down', children: 'Export' } });
export const Loading = meta.story({ args: { variant: 'primary', loading: true, children: 'Editing…' } });
export const Disabled = meta.story({
  args: { variant: 'primary', disabled: true, children: 'Create Album' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /create album/i })).toBeDisabled();
  },
});
export const NegativeDisabledWithIcons = meta.story({
  args: { variant: 'negative', disabled: true, prefixIcon: 'trash', suffixIcon: 'caret-down', children: 'Delete' },
});
export const FullWidth = meta.story({ args: { variant: 'primary', fullWidth: true, children: 'Start AI Cull' } });
