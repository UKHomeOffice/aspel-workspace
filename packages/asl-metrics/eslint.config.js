module.exports = [
  ...require('eslint-config-aspel/flat'),
  { languageOptions: { globals: { fetch: 'readonly' } } }
];
