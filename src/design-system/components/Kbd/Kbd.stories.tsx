import preview from '../../../../.storybook/preview';
import { Kbd } from './Kbd';

const meta = preview.meta({ component: Kbd, args: { children: '⌘Z' } });
export const Default = meta.story({});
export const Inverse = meta.story({ args: { inverse: true, children: 'L' } });
