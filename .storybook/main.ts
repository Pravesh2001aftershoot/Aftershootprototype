import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-mcp"
  ],
  "framework": "@storybook/react-vite",
  // Allow 127.0.0.1 as well as localhost: `storybook tools test` and some MCP clients
  // reach the dev server by IP, which Vite's host check otherwise blocks.
  async viteFinal(config) {
    config.server = { ...config.server, allowedHosts: ['localhost', '127.0.0.1'] };
    return config;
  },
});