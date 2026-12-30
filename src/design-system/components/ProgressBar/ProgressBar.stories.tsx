import preview from '../../../../.storybook/preview';
import { ProgressBar } from './ProgressBar';

const meta = preview.meta({ component: ProgressBar, args: { value: 0.4, label: 'Ingesting 40 of 100 photos' } });
export const Default = meta.story({});
export const Empty = meta.story({ args: { value: 0 } });
export const Complete = meta.story({ args: { value: 1 } });
export const Thick = meta.story({ args: { height: 6 } });
