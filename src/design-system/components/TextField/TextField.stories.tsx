import preview from '../../../../.storybook/preview';
import { TextField } from './TextField';

const meta = preview.meta({ component: TextField, args: { placeholder: 'e.g. Mara-Wedding', label: 'Text' } });
export const Boxed = meta.story({});
export const Underlined = meta.story({ args: { appearance: 'underlined', label: undefined, placeholder: 'Enter Album Name', size: 40 } });
export const WithIcon = meta.story({ args: { startIcon: 'magnifying-glass', label: undefined, placeholder: 'Search albums' } });
export const WithHelper = meta.story({ args: { label: 'Start at', defaultValue: '001', helper: 'Ex: 001_Mara-Wedding.NEF' } });
export const Disabled = meta.story({ args: { disabled: true, defaultValue: '~/Pictures/Client Preview' } });
