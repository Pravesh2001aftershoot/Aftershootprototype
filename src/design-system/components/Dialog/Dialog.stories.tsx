import preview from '../../../../.storybook/preview';
import { expect, fn, screen } from 'storybook/test';
import { Button } from '../Button/Button';
import { Text } from '../Text/Text';
import { Dialog } from './Dialog';

const meta = preview.meta({
  component: Dialog,
  argTypes: { size: { control: 'select', options: ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] } },
  args: {
    open: true,
    title: 'Create Album',
    subtitle: '217 photos',
    onClose: fn(),
    children: <Text variant="13-r" color="secondary">Choose a genre and what you want to do first.</Text>,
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
  args: { title: 'AI Automated Cull Settings', subtitle: undefined, onBack: fn(), size: 'xs' },
  play: async ({ args, userEvent }) => {
    await userEvent.click(await screen.findByRole('button', { name: 'Back' }));
    await expect(args.onBack).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await expect(args.onClose).toHaveBeenCalled();
  },
});
export const DeepTone = meta.story({ args: { title: 'Untitled Album', subtitle: undefined, tone: 'deep', size: 'xl' } });
export const Medium = meta.story({ args: { size: 'md' } });
export const NonDismissable = meta.story({ args: { closeOnEscape: false, closeOnBackdropClick: false } });
export const Bare = meta.story({ args: { bare: true, title: undefined, 'aria-label': 'Custom layout', children: 'Custom layout without a header.' } });
export const Size2xs = meta.story({ name: 'Size 2xs', args: { size: '2xs' } });
export const SizeXl = meta.story({ name: 'Size xl', args: { size: 'xl' } });
export const Size2xl = meta.story({ name: 'Size 2xl', args: { size: '2xl' } });
