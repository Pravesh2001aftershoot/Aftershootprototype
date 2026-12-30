import preview from '../../../../.storybook/preview';
import { expect, fn, screen } from 'storybook/test';
import { Button } from '../Button/Button';
import { Text } from '../Text/Text';
import { Dialog } from './Dialog';

const meta = preview.meta({
  component: Dialog,
  args: {
    open: true,
    title: 'Create Album',
    subtitle: '217 photos',
    onClose: fn(),
    children: <Text variant="body-13r" color="ui-type-2">Choose a genre and what you want to do first.</Text>,
  },
});

export const WithFooter = meta.story({
  args: {
    footer: (
      <>
        <Button variant="secondary">Cancel</Button>
        <Button variant="primary">Create Album</Button>
      </>
    ),
  },
});
/** Header shows the Phosphor arrow-left (Back) and x (Close) icon buttons. The dialog is portalled, so query the document. */
export const WithBack = meta.story({
  args: { title: 'AI Automated Cull Settings', subtitle: undefined, onBack: fn(), width: 440 },
  play: async ({ args, userEvent }) => {
    await userEvent.click(await screen.findByRole('button', { name: 'Back' }));
    await expect(args.onBack).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await expect(args.onClose).toHaveBeenCalled();
  },
});
export const DeepTone = meta.story({ args: { title: 'Untitled Album', subtitle: undefined, tone: 'deep', width: 'wide' } });
export const Regular = meta.story({ args: { width: 'regular' } });
