import storybook from 'eslint-plugin-storybook';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import importX from 'eslint-plugin-import-x';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import reactHooks from 'eslint-plugin-react-hooks';
import testingLibrary from 'eslint-plugin-testing-library';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';

const tsFiles = ['**/*.{ts,tsx,mts,cts}'];

export default defineConfig([
  globalIgnores([
    'dist/**',
    'storybook-static/**',
    'coverage/**',
    'node_modules/**',
    'eslint.config.mjs',
    'prettier.config.mjs',
    'lint-staged.config.mjs',
    'scripts/**',
    '.storybook/vite.config.ts',
    'articles/**',
  ]),

  js.configs.recommended,
  {
    rules: { 'no-nested-ternary': 'error' },
  },
  {
    files: tsFiles,
    ...react.configs.flat.recommended,
    extends: [tseslint.configs.recommended],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      'import-x': importX,
      'react-hooks': reactHooks,
      react,
    },
    settings: { react: { version: '19.3' } },

    rules: {
      ...react.configs.flat.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'react/jsx-no-leaked-render': ['error', { validStrategies: ['coerce'] }],
      'react/prop-types': 'off',
      'react/react-in-jsx-scope': 'off',
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index'], 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import-x/no-duplicates': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // Components are re-exported through the barrel; that is intentional.
      '@typescript-eslint/no-empty-object-type': 'off',
    },
  },

  {
    files: ['**/*.stories.{ts,tsx}', '**/*.test.{ts,tsx}', '.storybook/**/*.{ts,tsx}'],
    rules: {
      'react-hooks/rules-of-hooks': 'off',
    },
  },

  {
    files: ['**/*.stories.tsx'],
    rules: {
      // A `*Meta` object names the part a story documents, so the story's args
      // are typed by that part's props. Storybook reads it as configuration, not
      // as a story, and the object itself never reaches the render.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: 'Meta$' },
      ],
    },
  },

  {
    files: ['src/**/*.test.{ts,tsx}'],
    extends: [testingLibrary.configs['flat/react']],
    rules: {
      // These tests assert the rendered markup directly: the data-slot hooks and
      // class contracts consumers rely on have no accessible query equivalent.
      'testing-library/no-node-access': 'off',
      'testing-library/no-container': 'off',
    },
  },

  prettierRecommended,
  ...storybook.configs['flat/recommended'],
]);
