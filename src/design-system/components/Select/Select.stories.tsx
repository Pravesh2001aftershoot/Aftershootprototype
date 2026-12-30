import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { useState } from 'react';
import { expect, fn, screen } from 'storybook/test';
import { MenuItem } from '../Menu/Menu';
import { Select, type SelectOption } from './Select';

const genres: SelectOption[] = [
  { value: 'weddings', label: 'Weddings', icon: 'favorite' },
  { value: 'portraits', label: 'Portraits & Headshots', icon: 'portrait' },
  { value: 'sports', label: 'Sports Photography', icon: 'sports_soccer' },
];

const meta = preview.meta({
  component: Select,
  args: { value: null, options: genres, onChange: fn(), placeholder: 'Select a genre', label: 'Genre' },
});

export const Placeholder = meta.story({});
export const WithValue = meta.story({ args: { value: 'weddings' } });
export const Underlined = meta.story({ args: { value: 'portraits', appearance: 'underlined' } });
export const Link = meta.story({ args: { value: 'portraits', appearance: 'link', label: undefined } });
export const Grouped = meta.story({
  args: {
    value: 'ms3',
    label: 'AI Profile',
    options: [
      { value: 'ms3', label: 'My Style 3', group: 'Instant Profile' },
      { value: 'ms4', label: 'My Style 4', group: 'Instant Profile' },
      { value: 'ttl', label: 'True to Life', group: 'Downloaded' },
      { value: 'jpg', label: 'Clean JPEG', group: 'JPEG', disabled: true },
    ],
  },
});
export const WithFooter = meta.story({
  args: { value: 'weddings', footer: <MenuItem label="Choose Folder…" icon="folder_open" /> },
});
export const Interactive = meta.story({
  render: (args) => {
    const [v, setV] = useState<string | null>(null);
    return <Box sx={{ width: 260 }}><Select {...args} fullWidth value={v} onChange={(x) => { setV(x); args.onChange(x); }} /></Box>;
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /select a genre/i }));
    await userEvent.click(await screen.findByRole('menuitem', { name: /sports photography/i }));
    await expect(args.onChange).toHaveBeenCalledWith('sports');
  },
});
