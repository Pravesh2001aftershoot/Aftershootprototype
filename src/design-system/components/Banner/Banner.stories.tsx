import preview from '../../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Banner } from './Banner';

const meta = preview.meta({
  component: Banner,
  args: { header: 'Using multiple memory cards?', message: 'You can add and ingest cards one by one into the same album.' },
  argTypes: {
    variant: { control: 'select', options: ['neutral', 'success', 'info', 'warning', 'error'] },
    alignment: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
});
export const Neutral = meta.story({});
export const Success = meta.story({ args: { variant: 'success', header: 'Ingest complete', message: '217 photos copied to Mara Wedding.' } });
export const Info = meta.story({ args: { variant: 'info', icon: 'sim-card' } });
export const Warning = meta.story({ args: { variant: 'warning', header: 'Low disk space', message: 'Less than 5 GB left on Macintosh HD.' } });
export const ErrorState = meta.story({ name: 'Error', args: { variant: 'error', header: 'Card not readable', message: 'Re-insert the card and try again.' } });
export const TwoActions = meta.story({
  args: { variant: 'info', header: 'New AI Style available', message: undefined, actions: [{ label: 'Try it', onClick: fn() }, { label: 'Later', onClick: fn() }] },
});
export const VerticalWithAllSlots = meta.story({
  args: {
    variant: 'info',
    alignment: 'vertical',
    header: "You haven't edited these photos yet",
    message: 'Try AI Editing to bring out the best before exporting.',
    icon: 'sparkle',
    actions: [{ label: 'Try Editing', onClick: fn() }],
    onClose: fn(),
  },
});
export const Dismissible = meta.story({
  args: { onClose: fn() },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await expect(args.onClose).toHaveBeenCalled();
  },
});
export const NoIcon = meta.story({ args: { icon: false } });
