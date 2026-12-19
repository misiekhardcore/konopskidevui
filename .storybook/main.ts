import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  staticDirs: ['../assets'],
  addons: [
    '@storybook/addon-docs',
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
    '@chromatic-com/storybook',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  // Storybook 11 runs server-side docgen by default. This replaces
  // `typescript.reactDocgen` and its builder-only options.
  // A dedicated Vite config, so the builder does not inherit the library-mode
  // `build.lib` settings from vite.config.ts.
  core: {
    builder: {
      name: '@storybook/builder-vite',
      options: { viteConfigPath: '.storybook/vite.config.ts' },
    },
  },
  storySorts: [{ order: ['Foundations', 'Components', 'Recipes'] }],
});
