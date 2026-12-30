import preview from '../../../../.storybook/preview';
import { fn } from 'storybook/test';
import { Banner } from './Banner';

const meta = preview.meta({
  component: Banner,
  args: { title: 'Using multiple memory cards?', body: 'You can add and ingest cards one by one into the same album.' },
});
export const Default = meta.story({});
export const WithAction = meta.story({
  args: {
    title: "You haven't edited these photos yet",
    body: 'Try AI Editing to bring out the best before exporting.',
    icon: 'auto_awesome',
    actionLabel: 'Try Editing',
    onAction: fn(),
    onDismiss: fn(),
  },
});
