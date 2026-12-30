import preview from '../../../../.storybook/preview';
import { Button } from '../Button/Button';
import { EmptyState } from './EmptyState';

const meta = preview.meta({
  component: EmptyState,
  args: { title: 'No Photos to Show', body: 'Check a folder in the Source panel, or turn on more file types, to see photos.' },
});
export const Default = meta.story({});
export const WithAction = meta.story({
  args: { icon: 'photo_camera', title: 'Waiting for your first shot', body: 'Press your camera shutter or click Capture', action: <Button variant="primary" startIcon="photo_camera">Capture</Button> },
});
