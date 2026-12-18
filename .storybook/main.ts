import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  // Stories live next to the components they document.
  stories: ['../components/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/react-vite',
});
