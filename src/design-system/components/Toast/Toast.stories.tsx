import preview from '../../../../.storybook/preview';
import { fn } from 'storybook/test';
import { Toast } from './Toast';

const meta = preview.meta({ component: Toast, args: { open: true, message: 'Album created', onClose: fn(), duration: 600000 } });
export const Default = meta.story({});
export const WithDetail = meta.story({ args: { message: 'Undone · Highlights : -36', detail: 'DSC03014.ARW · Editing' } });
export const WithAction = meta.story({ args: { message: 'Removed DSC03014.ARW', actionLabel: 'Undo', actionShortcut: '⌘Z', onAction: fn() } });
