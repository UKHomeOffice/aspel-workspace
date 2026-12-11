const { defineConfig } = require('eslint/config');

module.exports = defineConfig([
  {
    ignores: [
      'migrations/2018*',
      'migrations/2019*',
      'migrations/202001*',
      'migrations/202002*',
      'migrations/202003*',
      'migrations/202004*',
      'migrations/202005*',
      'migrations/202006*',
      'migrations/20200708*',
      'migrations/20200710*',
      'migrations/20200715*',
      'test/migrations/202003*',
      'test/migrations/202004*',
      'test/migrations/202005*',
      'test/migrations/202006*',
      'test/migrations/20200708*',
      'test/migrations/20200710*',
      'test/migrations/20200715*'
    ]
  },

  ...require('eslint-config-aspel/flat'),
  {
    rules: {
      'check-file/filename-naming-convention': 'off',
      'no-param-reassign': 'off',
      camelcase: 'off',
      'n/no-extraneous-require': 'off',
      'n/no-path-concat': 'off',
      '@stylistic/no-multiple-empty-lines': 'off'
    }
  },
  {
    files: ['test/**/*.js'],
    languageOptions: {
      globals: {
        describe: 'readonly',
        it: 'readonly',
        before: 'readonly',
        after: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        context: 'readonly',
        specify: 'readonly'
      }
    }
  }
]);
