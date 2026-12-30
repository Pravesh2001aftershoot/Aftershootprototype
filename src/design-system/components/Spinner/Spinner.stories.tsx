import preview from '../../../../.storybook/preview';
import { Spinner } from './Spinner';

const meta = preview.meta({ component: Spinner, args: { size: 16 } });
export const Default = meta.story({});
export const Large = meta.story({ args: { size: 48, label: 'Ingesting in progress' } });
export const InButton = meta.story({ args: { size: 12, label: 'Saving' } });
