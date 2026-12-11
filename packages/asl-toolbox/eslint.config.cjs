const tsParser = require('@typescript-eslint/parser');

module.exports = [
  { ignores: ['dist/**'] },
  ...require('eslint-config-aspel/flat'),
  {
    languageOptions: { ecmaVersion: 'latest' },
    rules: { '@stylistic/generator-star-spacing': ['error', { before: false, after: true }] }
  },
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tsParser, ecmaVersion: 'latest', sourceType: 'module' }
  }
];
