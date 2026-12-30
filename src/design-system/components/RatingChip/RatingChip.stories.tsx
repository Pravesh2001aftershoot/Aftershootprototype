import preview from '../../../../.storybook/preview';
import { Box, ButtonBase } from '@mui/material';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { RatingChip, type Rating } from './RatingChip';

const meta = preview.meta({ component: RatingChip, args: { value: 5 } });

export const FiveStars = meta.story({});
export const FourStars = meta.story({ args: { value: 4 } });
export const ThreeStars = meta.story({ args: { value: 3 } });
export const TwoStars = meta.story({ args: { value: 2 } });
export const OneStar = meta.story({ args: { value: 1 } });
export const Unrated = meta.story({ args: { value: 0 } });
export const Medium = meta.story({ args: { value: 4, size: 'md' } });
export const AllRatings = meta.story({
  render: () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {([5, 4, 3, 2, 1, 0] as Rating[]).map((r) => <RatingChip key={r} value={r} />)}
    </Box>
  ),
});
export const Interactive = meta.story({
  args: { value: 2, onChange: fn() },
  render: (args) => {
    const [v, setV] = useState<Rating>(args.value);
    return <RatingChip {...args} value={v} onChange={(r) => { setV(r); args.onChange?.(r); }} />;
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: '4 stars' }));
    await expect(args.onChange).toHaveBeenCalledWith(4);
    await expect(canvas.getByRole('radio', { name: '4 stars' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(canvas.getByRole('radio', { name: '4 stars' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(0);
  },
});

const rowClick = fn();

/** Sits inside a clickable row (a real <button>) without nesting buttons; clicking it does not click the row. */
export const InsideClickableRow = meta.story({
  args: { value: 3, onChange: fn() },
  render: (args) => (
    <ButtonBase onClick={rowClick} sx={{ gap: 1, p: 1, justifyContent: 'space-between', width: 280, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
      <span>Clickable row</span>
      <RatingChip {...args} />
    </ButtonBase>
  ),
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    await expect(canvasElement.querySelectorAll('button button')).toHaveLength(0);
    await userEvent.click(canvas.getByRole('radio', { name: '5 stars' }));
    await expect(args.onChange).toHaveBeenCalled();
    await expect(rowClick).not.toHaveBeenCalled();
  },
});
