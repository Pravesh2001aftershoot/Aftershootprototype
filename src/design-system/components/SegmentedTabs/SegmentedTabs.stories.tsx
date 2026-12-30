import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { SegmentedTabs } from './SegmentedTabs';

const meta = preview.meta({
  component: SegmentedTabs,
  args: {
    value: 'cull',
    ariaLabel: 'Workspace',
    uppercase: true,
    onChange: fn(),
    options: [
      { value: 'cull', label: 'Cull' },
      { value: 'edit', label: 'Edit & Retouch' },
    ],
  },
});

export const Uppercase = meta.story({});
export const Fill = meta.story({
  args: { uppercase: false, value: 'grid', options: [{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }] },
});
export const IconOnly = meta.story({
  args: {
    variant: 'icon',
    value: 'grid',
    ariaLabel: 'View',
    options: [
      { value: 'grid', icon: 'squares-four', tooltip: 'Grid view', shortcut: 'G' },
      { value: 'loupe', icon: 'square', tooltip: 'Loupe view', shortcut: 'L' },
      { value: 'survey', icon: 'columns', tooltip: 'Survey mode', shortcut: 'N' },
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

export const BottomStroke = meta.story({
  args: { variant: 'bottomStroke', uppercase: false, value: 'all', options: [{ value: 'all', label: 'All', count: 144 }, { value: 'picks', label: 'Picks', count: 32 }, { value: 'rejects', label: 'Rejects' }] },
});
export const WithCounter = meta.story({
  args: { uppercase: false, value: 'picks', options: [{ value: 'all', label: 'All', count: 144 }, { value: 'picks', label: 'Picks', count: 32 }] },
});
export const Disabled = meta.story({
  args: { uppercase: false, value: 'a', options: [{ value: 'a', label: 'Enabled' }, { value: 'b', label: 'Disabled', disabled: true }] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tab', { name: 'Disabled' })).toBeDisabled();
  },
});
export const AllSizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'flex-start' }}>
      {(['xs', 's', 'm'] as const).flatMap((s) => [
        <SegmentedTabs key={`f-${s}`} {...args} uppercase={false} size={s} />,
        <SegmentedTabs key={`b-${s}`} {...args} uppercase={false} size={s} variant="bottomStroke" />,
      ])}
    </Box>
  ),
});
