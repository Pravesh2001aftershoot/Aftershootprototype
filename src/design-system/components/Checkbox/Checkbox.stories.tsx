import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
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
export const Compact = meta.story({ args: { size: 12, checked: true, label: '100NIKON' } });
export const Disabled = meta.story({ args: { disabled: true } });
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
export const Sizes = meta.story({
  render: () => (
    <Box sx={{ display: 'flex', gap: 2 }}>
      <Checkbox checked size={16} ariaLabel="16px" />
      <Checkbox checked size={12} ariaLabel="12px" />
    </Box>
  ),
});
