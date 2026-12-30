import { Box } from '@mui/material';
import preview from '../../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { GalleryCard } from './GalleryCard';

const photos = [1, 2, 3, 4].map((i) => `https://picsum.photos/seed/as-wedding-${i}/480/320`);

const meta = preview.meta({
  component: GalleryCard,
  decorators: [(Story) => <Box sx={{ width: 240 }}><Story /></Box>],
  args: {
    header: "We've created a Gallery for you",
    message: '48 photos ready to share.',
    name: 'Mara Wedding',
    photos,
    count: 48,
    onAction: fn(),
  },
});

/** Export menu use: cover chip, "+N" chip and the hyperlink CTA. */
export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Explore Gallery/ }));
    await expect(args.onAction).toHaveBeenCalled();
  },
});
/** Three photos or fewer: no "+N" chip. */
export const FewPhotos = meta.story({ args: { photos: photos.slice(0, 3), count: 3, message: '3 photos ready to share.' } });
/** Fewer photos than tiles: empty tiles show a placeholder icon. */
export const EmptyTiles = meta.story({ args: { photos: photos.slice(0, 1), count: 1, message: '1 photo ready to share.' } });
export const NoName = meta.story({ args: { name: undefined } });
export const WithoutAction = meta.story({ args: { onAction: undefined } });
export const CustomActionLabel = meta.story({ args: { actionLabel: 'Open Gallery' } });
