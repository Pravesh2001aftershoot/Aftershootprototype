import preview from '../../../../.storybook/preview';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { SegmentedTabs } from './SegmentedTabs';

const meta = preview.meta({
  component: SegmentedTabs,
  args: {
    value: 'cull',
    ariaLabel: 'Workspace',
    variant: 'caps',
    onChange: fn(),
    options: [
      { value: 'cull', label: 'Cull' },
      { value: 'edit', label: 'Edit & Retouch' },
    ],
  },
});

export const Caps = meta.story({});
export const Default = meta.story({
  args: { variant: 'default', value: 'grid', options: [{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }] },
});
export const IconOnly = meta.story({
  args: {
    variant: 'icon',
    value: 'grid',
    ariaLabel: 'View',
    options: [
      { value: 'grid', icon: 'grid_view', tooltip: 'Grid view', shortcut: 'G' },
      { value: 'loupe', icon: 'crop_square', tooltip: 'Loupe view', shortcut: 'L' },
      { value: 'survey', icon: 'view_column_2', tooltip: 'Survey mode', shortcut: 'N' },
    ],
  },
});
export const Interactive = meta.story({
  render: (args) => {
    const [v, setV] = useState(args.value);
    return <SegmentedTabs {...args} value={v} onChange={(x) => { setV(x); args.onChange(x); }} />;
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('tab', { name: /edit & retouch/i }));
    await expect(args.onChange).toHaveBeenCalledWith('edit');
    await expect(canvas.getByRole('tab', { name: /edit & retouch/i })).toHaveAttribute('aria-selected', 'true');
  },
});
