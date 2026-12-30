import preview from '../../../../.storybook/preview';
import { Box, ButtonBase } from '@mui/material';
import { expect, fn } from 'storybook/test';
import { IconButton } from './IconButton';

const meta = preview.meta({
  component: IconButton,
  args: { icon: 'house', label: 'Home', onClick: fn() },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Home' }));
    await expect(args.onClick).toHaveBeenCalled();
  },
});
export const Selected = meta.story({ args: { icon: 'scissors', label: 'AI Culling', selected: true, size: 36 } });
export const WithShortcut = meta.story({ args: { icon: 'squares-four', label: 'Grid view', shortcut: 'G' } });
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
