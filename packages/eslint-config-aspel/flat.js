'use strict';

const neostandard = require('neostandard');
const checkFile = require('eslint-plugin-check-file');
const noOnlyTests = require('eslint-plugin-no-only-tests');
const implicitDependencies = require('eslint-plugin-implicit-dependencies');
const react = require('eslint-plugin-react');
const { fixupPluginRules } = require('@eslint/compat');
const globals = require('globals');

const base = neostandard({ semi: true });

// neostandard enforces JSX formatting that the previous semistandard config did not
const jsxStyleOff = Object.fromEntries(
  base.flatMap(c => Object.keys(c.rules || {}))
    .filter(r => r.startsWith('@stylistic/jsx-'))
    .map(r => [r, 'off'])
);

// Rules neostandard enables that the legacy semistandard 11 config did not. Disabled so migrated modules report the same
// results as before; remove entries (and fix the findings) one at a time once all modules are on ESLint 10.
const legacyParity = Object.fromEntries([
  'no-var', 'object-shorthand', 'array-callback-return', 'default-case-last', 'no-async-promise-executor',
  'no-case-declarations', 'no-useless-backreference', 'no-empty', 'no-import-assign', 'no-loss-of-precision',
  'no-misleading-character-class', 'no-prototype-builtins', 'no-useless-catch', 'no-object-constructor',
  'no-new-native-nonconstructor', 'no-unreachable-loop', 'no-void', 'prefer-const', 'prefer-regex-literals',
  'n/no-exports-assign', '@stylistic/array-bracket-spacing', '@stylistic/computed-property-spacing',
  '@stylistic/lines-between-class-members', '@stylistic/multiline-ternary', '@stylistic/object-curly-newline',
  '@stylistic/object-curly-spacing', '@stylistic/quote-props', '@stylistic/no-multiple-empty-lines', 'n/no-path-concat'
].map(r => [r, 'off']));

// Flat config equivalent of ./index.js (semistandard + local rules) for ESLint 9/10.
module.exports = [
  ...base,
  {
    // neostandard scopes its plugins to js files; register them everywhere so rules also apply to e.g. .ts overrides
    plugins: Object.assign({}, ...base.map(c => c.plugins || {}))
  },
  {
    // the legacy config did not report these
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.node, ...globals.jest }
    },
    plugins: {
      'check-file': checkFile,
      'implicit-dependencies': fixupPluginRules(implicitDependencies),
      'no-only-tests': noOnlyTests
    },
    rules: {
      // filenames must be lower case, hyphen separated
      'check-file/filename-naming-convention': [
        'error',
        { '**/*': 'KEBAB_CASE' },
        { ignoreMiddleExtensions: true }
      ],
      // you can't `require` things which are not dependencies per package.json
      'implicit-dependencies/no-implicit': 'off',
      'n/no-extraneous-require': 'error',
      'no-only-tests/no-only-tests': 'error',
      'no-param-reassign': 'warn',
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true, allowTemplateLiterals: 'always' }],
      ...legacyParity,
      '@stylistic/padded-blocks': 'off',
      '@stylistic/space-before-function-paren': 'off',
      '@stylistic/spaced-comment': 'off'
    }
  },
  {
    // eslint-plugin-react does not yet support ESLint 10; fixupPluginRules shims the removed context APIs
    files: ['**/*.{js,jsx}'],
    plugins: { react: fixupPluginRules(react) },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    settings: { react: { version: '16.14' } },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...jsxStyleOff,
      'react/display-name': 'off',
      'react/prop-types': 'off',
      'react/jsx-uses-vars': 'warn'
    }
  },
  {
    files: ['**/test/**', '**/*.test.js', '**/*.spec.js'],
    languageOptions: { globals: { ...globals.mocha } }
  },
  {
    files: ['**/eslint.config.js'],
    rules: { 'n/no-extraneous-require': 'off' }
  }
];
