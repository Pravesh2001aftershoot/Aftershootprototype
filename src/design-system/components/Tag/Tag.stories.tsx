import preview from '../../../../.storybook/preview';
import { Box } from '@mui/material';
import { expect } from 'storybook/test';
import { Tag, type TagBackgroundStyle, type TagSize, type TagVariant } from './Tag';

const VARIANTS: Exclude<TagVariant, 'brand'>[] = ['neutral', 'success', 'warning', 'info', 'error'];
const BACKGROUNDS: TagBackgroundStyle[] = ['filled', 'outline', 'color'];
const SIZES: TagSize[] = ['xs', 's', 'm'];

const meta = preview.meta({
  component: Tag,
  args: { children: 'Beta' },
  argTypes: {
    variant: { control: 'select', options: [...VARIANTS, 'brand'] },
    backgroundStyle: { control: 'select', options: BACKGROUNDS },
    backgroundOpacity: { control: 'select', options: ['default', 'soft'] },
    size: { control: 'select', options: SIZES },
  },
});

export const Neutral = meta.story({
  args: { children: '144' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('144')).toBeVisible();
  },
});
export const Outline = meta.story({ args: { variant: 'info', backgroundStyle: 'outline', children: 'Info' } });
export const ColorBg = meta.story({ args: { variant: 'info', backgroundStyle: 'color', children: 'New' } });
export const Success = meta.story({ args: { variant: 'success', backgroundStyle: 'color', children: 'Recommended' } });
export const Warning = meta.story({ args: { variant: 'warning', backgroundStyle: 'color', children: 'Pro' } });
export const Info = meta.story({ args: { variant: 'info', children: 'Info' } });
export const ErrorTag = meta.story({ name: 'Error', args: { variant: 'error', children: 'Failed' } });
export const NeutralSoft = meta.story({ args: { variant: 'neutral', backgroundOpacity: 'soft', children: 'Draft' } });
export const SuccessSoft = meta.story({ args: { variant: 'success', backgroundOpacity: 'soft', children: 'Done' } });
export const WarningSoft = meta.story({ args: { variant: 'warning', backgroundOpacity: 'soft', children: 'Review' } });
export const InfoSoft = meta.story({ args: { variant: 'info', backgroundOpacity: 'soft', children: 'Syncing' } });
export const ErrorSoft = meta.story({ args: { variant: 'error', backgroundOpacity: 'soft', children: 'Blurred' } });
export const Brand = meta.story({ args: { variant: 'brand', children: 'One Click' } });
export const WithPrefixIcon = meta.story({ args: { variant: 'success', backgroundStyle: 'color', prefixIcon: 'sparkle', children: 'AI' } });
export const WithSuffixIcon = meta.story({ args: { suffixIcon: 'caret-down', children: 'Sort' } });

export const AllSizes = meta.story({
  render: (args) => (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      {SIZES.map((s) => <Tag key={s} {...args} size={s}>Size {s}</Tag>)}
    </Box>
  ),
});

/** variant × backgroundStyle (and the soft opacity of `filled`). */
export const AllVariants = meta.story({
  render: () => (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, max-content)', gap: 1, alignItems: 'center' }}>
      {VARIANTS.flatMap((v) => [
        ...BACKGROUNDS.map((b) => <Tag key={`${v}-${b}`} variant={v} backgroundStyle={b}>{`${v} ${b}`}</Tag>),
        <Tag key={`${v}-soft`} variant={v} backgroundOpacity="soft">{`${v} soft`}</Tag>,
      ])}
    </Box>
  ),
});
