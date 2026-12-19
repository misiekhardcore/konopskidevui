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
  // A dedicated Vite config, so the builder does not inherit the library-mode
  // `build.lib` settings from vite.config.ts.
  core: {
    builder: {
      name: '@storybook/builder-vite',
      options: { viteConfigPath: '.storybook/vite.config.ts' },
    },
  },
  typescript: {
    // react-docgen cannot see through class-variance-authority, so the variant
    // unions would degrade to `string`. The TypeScript-based docgen reads the
    // real prop types, which is what makes the Controls panel accurate.
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      tsconfigPath: './tsconfig.json',
      // The default include glob (`**/*.tsx`) does not match dot-folders, so
      // `.storybook/preview.tsx` would be skipped as outside the TS project.
      include: ['**/*.tsx', '.storybook/**/*.tsx'],
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      savePropValueAsString: true,
      propFilter: (prop) => (prop.parent ? !/node_modules/.test(prop.parent.fileName) : true),
    },
  },
  storySorts: [{ order: ['Foundations', 'Components', 'Recipes'] }],
});
