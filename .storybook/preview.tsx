import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { Box } from '@mui/material';
import { DesignSystemProvider, t, type ThemeMode } from '../src/design-system';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  globalTypes: {
    theme: {
      description: 'Design-system theme (L1 semantic token set)',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'dark', title: 'Dark (DS v2 · App)' },
          { value: 'light', title: 'Light (Store V3)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'dark' },
  decorators: [
    (Story, { globals }) => (
      <DesignSystemProvider mode={(globals.theme as ThemeMode) ?? 'dark'}>
        <Box sx={{ background: t('ui-surface-0'), color: t('ui-type-1'), minHeight: 160, p: '24px' }}>
          <Story />
        </Box>
      </DesignSystemProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    backgrounds: { disable: true },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});
