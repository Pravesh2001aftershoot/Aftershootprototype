import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { expect } from 'storybook/test';
import { ProgressBar, type ProgressState } from './ProgressBar';

const meta = preview.meta({
  component: ProgressBar,
  args: { value: 0.4, label: 'Ingesting 40 of 100 photos' },
  argTypes: {
    state: { control: 'select', options: ['default', 'inProgress', 'completed', 'success', 'error'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
});
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
  },
});
export const Empty = meta.story({ args: { value: 0 } });
export const Complete = meta.story({ args: { value: 1, state: 'completed' } });
export const Small = meta.story({ args: { size: 'sm' } });
export const Indeterminate = meta.story({ args: { variant: 'indeterminate' } });
export const States = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: 320 }}>
      {(['default', 'inProgress', 'completed', 'success', 'error'] as ProgressState[]).map((s) => (
        <ProgressBar key={s} {...args} state={s} value={s === 'completed' || s === 'success' ? 1 : 0.6} label={s} />
      ))}
    </Box>
  ),
});
