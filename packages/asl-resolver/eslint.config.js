const { fixupPluginRules } = require('@eslint/compat');
const undocumentedEnv = require('eslint-plugin-undocumented-env');

module.exports = [
  { ignores: ['.mocharc.js'] },
  ...require('eslint-config-aspel/flat'),
  {
    plugins: { 'undocumented-env': fixupPluginRules(undocumentedEnv) },
    rules: {
      'undocumented-env/no-undocumented': 'error',
      '@stylistic/indent': 'off'
    }
  }
];
