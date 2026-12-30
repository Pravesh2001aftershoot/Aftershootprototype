import preview from '../../../../.storybook/preview';
import { expect } from 'storybook/test';
import { IconButton } from '../IconButton/IconButton';
import { Tag } from '../Tag/Tag';
import { Text } from '../Text/Text';
import { PanelSection } from './PanelSection';

const meta = preview.meta({
  component: PanelSection,
  args: {
    title: 'Light',
    children: <Text color="secondary">Exposure, Contrast, Highlights, Shadows…</Text>,
    actions: (
      <>
        <IconButton icon="eye" label="Toggle visibility" />
        <IconButton icon="arrow-counter-clockwise" label="Reset section" />
      </>
    ),
  },
});

export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    const header = canvas.getByRole('button', { name: /light/i, expanded: true });
    await userEvent.click(header);
    await expect(header).toHaveAttribute('aria-expanded', 'false');
  },
});
export const Collapsed = meta.story({ args: { defaultOpen: false } });
export const WithAdornment = meta.story({ args: { title: 'Subject Sync', adornment: <Tag variant="info" backgroundStyle="color" size="xs">New</Tag>, actions: undefined } });
