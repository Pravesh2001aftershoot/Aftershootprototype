import preview from '../../../../.storybook/preview';
import { expect, screen } from 'storybook/test';
import { Button } from '../Button/Button';
import { Tooltip } from './Tooltip';

const meta = preview.meta({
  component: Tooltip,
  args: { title: 'Loupe view', shortcut: 'L', children: <Button>Hover me</Button> },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: /hover me/i }));
    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Loupe view');
  },
});
export const Open = meta.story({ args: { open: true, title: 'Home', shortcut: undefined } });
export const Big = meta.story({
  args: { open: true, variant: 'big', shortcut: undefined, title: 'AI Culling groups duplicates, flags blurry and closed-eye shots and suggests your best picks.' },
});
export const Compact = meta.story({ args: { open: true, compact: true, title: 'Flag', shortcut: 'P' } });
