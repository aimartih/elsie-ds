import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  // Stories live next to the components they document.
  stories: ['../components/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  // Files written outside this process — an editor that saves atomically, or a
  // sync/bridge that writes a temp file and renames over the original — are
  // often missed by the native watcher, which leaves an already-loaded module
  // (dist/variables.css in particular) stale in the browser while the file on
  // disk is correct. Polling catches renames reliably.
  viteFinal: async (config) => ({
    ...config,
    server: {
      ...config.server,
      watch: { ...(config.server?.watch ?? {}), usePolling: true, interval: 300 },
    },
  }),
});
