import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { expect } from 'storybook/test';
import { Icon, iconNames } from './Icon';

const meta = preview.meta({ component: Icon, args: { name: 'images' } });

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg.ds-icon');
    await expect(svg).toHaveAttribute('width', '16');
    await expect(svg).toHaveAttribute('data-weight', 'regular');
  },
});
export const Filled = meta.story({
  args: { filled: true, name: 'star' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg.ds-icon')).toHaveAttribute('data-weight', 'fill');
  },
});
export const Bold = meta.story({ args: { bold: true, name: 'check', size: 's' } });
/** S 12 · M 16 · L 20 · XL 24. */
export const Sizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
      {(['s', 'm', 'l', 'xl'] as const).map((s) => (
        <Icon key={s} {...args} size={s} />
      ))}
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const widths = [...canvasElement.querySelectorAll('svg.ds-icon')].map((el) => el.getAttribute('width'));
    await expect(widths).toEqual(['12', '16', '20', '24']);
  },
});
/** Every icon registered in `icons.ts`, the only icons the product may use. */
export const Registry = meta.story({
  render: () => (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 2 }}>
      {iconNames.map((n) => (
        <Box key={n} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, fontSize: 11, opacity: 0.8 }}>
          <Icon name={n} size="l" />
          <span>{n}</span>
        </Box>
      ))}
    </Box>
  ),
});
