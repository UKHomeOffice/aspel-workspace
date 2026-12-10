module.exports = [
  { ignores: ['public'] },
  ...require('eslint-config-aspel/flat'),
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...require('globals').browser }
    },
    rules: {
      'no-console': 'warn',
      'no-var': 'error',
      'no-irregular-whitespace': ['error', { skipStrings: false }],
      // indent cannot parse the mixed ternary/JSX layout the legacy config tolerated
      '@stylistic/indent': 'off'
    }
  }
];
