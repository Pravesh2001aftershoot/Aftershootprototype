import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { TextField } from './TextField';

const meta = preview.meta({ component: TextField, args: { placeholder: 'e.g. Mara-Wedding', label: 'Text' } });
export const Outlined = meta.story({});
export const Underlined = meta.story({ args: { variant: 'underlined', label: undefined, placeholder: 'Enter Album Name', size: 'lg' } });
export const Required = meta.story({ args: { required: true } });
export const ErrorState = meta.story({ name: 'Error', args: { status: 'error', defaultValue: 'Wedding//', helperText: 'Names can’t contain “/”.' } });
export const Success = meta.story({ args: { status: 'success', defaultValue: 'Mara Wedding', helperText: 'Name is available.' } });
export const AllSizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, width: 260 }}>
      {(['xs', 'sm', 'md', 'lg'] as const).map((s) => <TextField key={s} {...args} size={s} label={`Size ${s}`} />)}
    </Box>
  ),
});
export const UnderlinedAllStates = meta.story({
  render: () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, width: 260 }}>
      <TextField variant="underlined" label="Default" placeholder="Album name" />
      <TextField variant="underlined" label="Error" status="error" defaultValue="Wedding//" helperText="Invalid name" />
      <TextField variant="underlined" label="Success" status="success" defaultValue="Mara Wedding" helperText="Available" />
      <TextField variant="underlined" label="Disabled" disabled defaultValue="Locked" />
    </Box>
  ),
});
export const Multiline = meta.story({ args: { multiline: true, minRows: 3, label: 'Notes', placeholder: 'Add a note' } });
export const WithIcon = meta.story({ args: { prefixIcon: 'magnifying-glass', label: undefined, placeholder: 'Search albums' } });
export const WithHelper = meta.story({ args: { label: 'Start at', defaultValue: '001', helperText: 'Ex: 001_Mara-Wedding.NEF' } });
export const Disabled = meta.story({ args: { disabled: true, defaultValue: '~/Pictures/Client Preview' } });
