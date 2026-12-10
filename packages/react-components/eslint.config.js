const js = require('@eslint/js');
const globals = require('globals');
const react = require('eslint-plugin-react');
const { fixupPluginRules } = require('@eslint/compat');

module.exports = [
  { ignores: ['eslint.config.js', '**/example', '**/components', '**/dist', '**/assets', '**/scripts', '**/__tests__', '**/*.spec.*'] },
  { linterOptions: { reportUnusedDisableDirectives: 'off' } },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    // eslint-plugin-react does not yet support ESLint 10; fixupPluginRules shims the removed context APIs
    plugins: { react: fixupPluginRules(react) },
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.node, ...globals.browser, ...globals.commonjs, ...globals.es2015 }
    },
    settings: { react: { version: '16.14' } },
    rules: {
      ...react.configs.flat.recommended.rules,
      'react/prop-types': 'off',
      indent: ['error', 4, { SwitchCase: 1 }],
      'linebreak-style': ['error', 'unix'],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_$', caughtErrors: 'none' }],
      'no-useless-assignment': 'off',
      quotes: ['error', 'single'],
      semi: ['error', 'always'],
      'object-curly-spacing': ['error', 'always'],
      'no-trailing-spaces': 'error'
    }
  },
  {
    files: ['**/__tests__/**'],
    languageOptions: {
      globals: { ...globals.jest, render: 'off', shallow: 'off', wrapper: 'off', mount: 'off' }
    }
  }
];
