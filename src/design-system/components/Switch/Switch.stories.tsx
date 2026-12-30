import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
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
