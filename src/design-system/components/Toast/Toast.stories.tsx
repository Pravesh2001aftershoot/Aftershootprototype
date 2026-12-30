import preview from '../../../../.storybook/preview';
import { fn } from 'storybook/test';
import { Toast } from './Toast';

const meta = preview.meta({
  component: Toast,
  args: { open: true, message: 'Album created', onClose: fn(), duration: 600000 },
  argTypes: { variant: { control: 'select', options: ['basic', 'info', 'success', 'error', 'warning'] } },
});
export const Basic = meta.story({});
export const Success = meta.story({ args: { variant: 'success', message: 'Export complete' } });
export const ErrorState = meta.story({ name: 'Error', args: { variant: 'error', message: 'Export failed' } });
export const Warning = meta.story({ args: { variant: 'warning', message: 'Card ejected during copy' } });
export const Info = meta.story({ args: { variant: 'info', message: 'Syncing edits' } });
export const CustomIcon = meta.story({ args: { icon: 'sparkle', variant: 'info', message: 'AI Style applied' } });
export const Closable = meta.story({ args: { closable: true, message: 'Album created' } });
export const WithDetail = meta.story({ args: { message: 'Undone · Highlights : -36', detail: 'DSC03014.ARW · Editing' } });
export const Shortcut = meta.story({ args: { message: 'Removed DSC03014.ARW', actionLabel: 'Undo', actionShortcut: '⌘Z', onAction: fn() } });
