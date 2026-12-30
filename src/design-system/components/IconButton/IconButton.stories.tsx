import preview from '../../../../.storybook/preview';
import { Box, ButtonBase } from '@mui/material';
import { expect, fn } from 'storybook/test';
import { IconButton, type IconButtonSize, type IconButtonVariant } from './IconButton';

const VARIANTS: IconButtonVariant[] = ['primary', 'secondary', 'outlined', 'text', 'negative'];
const SIZES: IconButtonSize[] = ['2xs', 'xs', 'sm', 'md', 'lg'];

const meta = preview.meta({
  component: IconButton,
  args: { icon: 'house', label: 'Home', onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'select', options: SIZES },
  },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Home' }));
    await expect(args.onClick).toHaveBeenCalled();
  },
});
export const Primary = meta.story({ args: { variant: 'primary', icon: 'plus', label: 'Add' } });
export const Secondary = meta.story({ args: { variant: 'secondary', icon: 'gear', label: 'Settings' } });
export const Outlined = meta.story({ args: { variant: 'outlined', icon: 'export', label: 'Export' } });
export const Text = meta.story({ args: { variant: 'text', icon: 'flag', label: 'Flag' } });
export const Negative = meta.story({ args: { variant: 'negative', icon: 'trash', label: 'Delete' } });

/** Every variant in its default, active and disabled state. */
export const AllVariants = meta.story({
  args: { tooltip: false },
  render: (args) => (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', gap: 1.5, alignItems: 'center' }}>
      {VARIANTS.flatMap((v) => [
        <IconButton key={`${v}-d`} {...args} variant={v} label={v} />,
        <IconButton key={`${v}-a`} {...args} variant={v} label={`${v} active`} isActive />,
        <IconButton key={`${v}-x`} {...args} variant={v} label={`${v} disabled`} disabled />,
      ])}
    </Box>
  ),
});

export const Active = meta.story({
  args: { icon: 'scissors', label: 'AI Culling', isActive: true, size: 'lg' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'AI Culling' })).toHaveAttribute('aria-pressed', 'true');
  },
});
export const WithShortcut = meta.story({ args: { icon: 'squares-four', label: 'Grid view', shortcut: 'G' } });
export const AllSizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      {SIZES.map((s) => (
        <IconButton key={s} {...args} size={s} label={`Size ${s}`} />
      ))}
    </Box>
  ),
});
export const Disabled = meta.story({ args: { disabled: true, tooltip: false } });

const rowClick = fn();

/** Sits inside a clickable row (a real <button>) without nesting buttons. Clicks bubble like any button; call stopPropagation in onClick when the row must not react. */
export const InsideClickableRow = meta.story({
  args: { icon: 'flag', label: 'Flag', tooltip: false, onClick: fn() },
  render: (args) => (
    <ButtonBase onClick={rowClick} sx={{ gap: 1, p: 1, justifyContent: 'space-between', width: 280, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
      <span>Clickable row</span>
      <IconButton
        {...args}
        onClick={(e) => {
          e.stopPropagation();
          args.onClick?.(e);
        }}
      />
    </ButtonBase>
  ),
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    await expect(canvasElement.querySelectorAll('button button')).toHaveLength(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Flag' }));
    await expect(args.onClick).toHaveBeenCalled();
    await expect(rowClick).not.toHaveBeenCalled();
  },
});

/** The icon switches to Phosphor's fill weight on hover, and back on leave. */
export const HoverFill = meta.story({
  args: { tooltip: false },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const icon = () => canvasElement.querySelector('svg.ds-icon');
    await expect(icon()).toHaveAttribute('data-weight', 'regular');
    await userEvent.hover(canvas.getByRole('button', { name: 'Home' }));
    await expect(icon()).toHaveAttribute('data-weight', 'fill');
    await userEvent.unhover(canvas.getByRole('button', { name: 'Home' }));
    await expect(icon()).toHaveAttribute('data-weight', 'regular');
  },
});
