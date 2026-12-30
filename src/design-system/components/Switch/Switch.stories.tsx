import preview from '../../../../.storybook/preview';
import { Box, ButtonBase } from '@mui/material';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Switch } from './Switch';

const meta = preview.meta({ component: Switch, args: { checked: true, label: 'AI Cropping', onChange: fn() } });

export const On = meta.story({});
export const Off = meta.story({ args: { checked: false } });
export const LabelStart = meta.story({
  args: { labelPlacement: 'start' },
  render: (args) => <Box sx={{ width: 280 }}><Switch {...args} /></Box>,
});
export const Disabled = meta.story({ args: { disabled: true } });
export const DisabledOff = meta.story({ args: { disabled: true, checked: false } });
export const Sizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
      {(['sm', 'md', 'lg'] as const).map((s) => <Switch key={s} {...args} size={s} label={`Size ${s}`} />)}
    </Box>
  ),
});
export const Interactive = meta.story({
  render: (args) => {
    const [on, setOn] = useState(false);
    return <Switch {...args} checked={on} onChange={(v) => { setOn(v); args.onChange?.(v); }} />;
  },
  play: async ({ canvas, userEvent, args }) => {
    const sw = canvas.getByRole('switch');
    await userEvent.click(sw);
    await expect(sw).toHaveAttribute('aria-checked', 'true');
    await expect(args.onChange).toHaveBeenCalledWith(true);
  },
});

const rowClick = fn();

/** Sits inside a clickable row (a real <button>) without nesting buttons; clicking it does not click the row. */
export const InsideClickableRow = meta.story({
  args: { checked: false, label: undefined, ariaLabel: 'Toggle row', onChange: fn() },
  render: (args) => (
    <ButtonBase onClick={rowClick} sx={{ gap: 1, p: 1, justifyContent: 'space-between', width: 280, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
      <span>Clickable row</span>
      <Switch {...args} />
    </ButtonBase>
  ),
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    await expect(canvasElement.querySelectorAll('button button')).toHaveLength(0);
    await userEvent.click(canvas.getByRole('switch'));
    await expect(args.onChange).toHaveBeenCalled();
    await expect(rowClick).not.toHaveBeenCalled();
  },
});
