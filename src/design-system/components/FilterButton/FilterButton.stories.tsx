import preview from '../../../../.storybook/preview';
import { fn } from 'storybook/test';
import { FilterButton } from './FilterButton';

const meta = preview.meta({ component: FilterButton, args: { label: 'Ratings', caret: true, onClick: fn() } });
export const Resting = meta.story({});
export const Active = meta.story({ args: { active: true } });
export const WithCount = meta.story({ args: { active: true, count: 3 } });
export const IconOnly = meta.story({ args: { label: undefined, caret: false, icon: 'flag', tooltip: 'Picked', iconFilled: true } });
export const IconAndLabel = meta.story({ args: { icon: 'sparkle', label: 'Cull Filters', count: 2, active: true } });
export const Disabled = meta.story({ args: { disabled: true } });
