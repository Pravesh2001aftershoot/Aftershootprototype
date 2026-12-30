/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import locatorBabel from '@locator/babel-jsx'
import { defineConfig } from 'vite'
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    // LocatorJS (data-id mode): tags JSX with source locations so Alt+click opens the
    // component in the editor. Dev server only; production builds skip Babel entirely.
    ...(command === 'serve'
      ? [babel({ include: /[\\/]src[\\/].*\.[jt]sx$/, plugins: [[locatorBabel, { env: 'development' }]] })]
      : []),
  ],
  // Fixed port so this prototype never collides with other local apps (5173 is in use).
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
}))
