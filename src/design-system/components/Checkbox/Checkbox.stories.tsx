import preview from '../../../../.storybook/preview';
import { Box, ButtonBase } from '@mui/material';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Checkbox } from './Checkbox';

const meta = preview.meta({
  component: Checkbox,
  args: { checked: false, label: 'Include subfolders', onChange: fn() },
});

export const Unchecked = meta.story({});
export const Checked = meta.story({ args: { checked: true } });
export const Indeterminate = meta.story({ args: { checked: false, indeterminate: true, label: 'DCIM' } });
export const Compact = meta.story({ args: { size: 'sm', checked: true, label: '100NIKON' } });
export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toHaveAttribute('aria-disabled', 'true');
  },
});
export const DisabledChecked = meta.story({ args: { disabled: true, checked: true, label: 'Locked' } });
export const Interactive = meta.story({
  render: (args) => {
    const [on, setOn] = useState(false);
    return (
      <Checkbox
        {...args}
        checked={on}
        onChange={(v, e) => {
          setOn(v);
          args.onChange?.(v, e);
        }}
      />
    );
  },
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole('checkbox');
    await expect(box).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(box);
    await expect(box).toHaveAttribute('aria-checked', 'true');
    await expect(args.onChange).toHaveBeenCalled();
  },
});
export const CheckboxSizes = meta.story({
  render: () => (
    <Box sx={{ display: 'flex', gap: 2 }}>
      <Checkbox checked size="sm" ariaLabel="Small 12px" />
      <Checkbox checked size="md" ariaLabel="Medium 16px" />
      <Checkbox checked size="lg" ariaLabel="Large 20px" />
    </Box>
  ),
});

const rowClick = fn();

/** Sits inside a clickable row (a real <button>) without nesting buttons; clicking it does not click the row. */
export const InsideClickableRow = meta.story({
  args: { checked: false, label: undefined, ariaLabel: 'Select row', onChange: fn() },
  render: (args) => (
    <ButtonBase onClick={rowClick} sx={{ gap: 1, p: 1, justifyContent: 'space-between', width: 280, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
      <span>Clickable row</span>
      <Checkbox {...args} />
    </ButtonBase>
  ),
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    await expect(canvasElement.querySelectorAll('button button')).toHaveLength(0);
    await userEvent.click(canvas.getByRole('checkbox'));
    await expect(args.onChange).toHaveBeenCalled();
    await expect(rowClick).not.toHaveBeenCalled();
  },
});
