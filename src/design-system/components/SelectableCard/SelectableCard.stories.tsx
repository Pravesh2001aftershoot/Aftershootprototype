import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { Tag } from '../Tag/Tag';
import { SelectableCard } from './SelectableCard';

const meta = preview.meta({
  component: SelectableCard,
  args: { title: 'Cull', description: 'Pick the keepers', icon: 'scissors', onClick: fn() },
});

export const Default = meta.story({ render: (args) => <Box sx={{ width: 160 }}><SelectableCard {...args} /></Box> });
export const Selected = meta.story({ args: { selected: true }, render: (args) => <Box sx={{ width: 160 }}><SelectableCard {...args} /></Box> });
export const Brand = meta.story({ args: { title: 'One Click', icon: 'lightning', brand: true }, render: (args) => <Box sx={{ width: 160 }}><SelectableCard {...args} /></Box> });
export const RowWithBadge = meta.story({
  args: { layout: 'row', title: 'AI Automated Cull', description: 'AI selects your best shots.', icon: 'sparkle', badge: <Tag variant="success" backgroundStyle="color" size="xs">Recommended</Tag> },
  render: (args) => <Box sx={{ width: 420 }}><SelectableCard {...args} /></Box>,
});
export const Disabled = meta.story({ args: { disabled: true, title: 'Edit Lr / C1 Catalog' }, render: (args) => <Box sx={{ width: 160 }}><SelectableCard {...args} /></Box> });
export const ChooseOne = meta.story({
  render: (args) => {
    const [v, setV] = useState<string | null>(null);
    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 140px)', gap: 1 }}>
        {([['cull', 'Cull', 'scissors'], ['edit', 'Edit', 'sliders-horizontal'], ['retouch', 'Retouch', 'user-focus'], ['one', 'One Click', 'lightning']] as const).map(([k, label, icon]) => (
          <SelectableCard key={k} title={label} icon={icon} selected={v === k} brand={k === 'one'} onClick={() => { setV(k); args.onClick?.(); }} />
        ))}
      </Box>
    );
  },
  play: async ({ canvas, userEvent, args }) => {
    const edit = canvas.getByRole('button', { name: /edit/i });
    await userEvent.click(edit);
    await expect(edit).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onClick).toHaveBeenCalled();
  },
});
