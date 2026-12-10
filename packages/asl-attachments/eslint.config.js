const chaiFriendly = require('eslint-plugin-chai-friendly');

module.exports = [
  ...require('eslint-config-aspel/flat'),
  {
    files: ['test/**/*.js'],
    plugins: { 'chai-friendly': chaiFriendly },
    rules: {
      'no-unused-expressions': 'off',
      'chai-friendly/no-unused-expressions': 'error'
    }
  }
];
