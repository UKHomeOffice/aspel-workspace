module.exports = [
  { ignores: ['public', '.tmp'] },
  ...require('eslint-config-aspel/flat'),
  { languageOptions: { globals: { fetch: 'readonly' } } },
  {
    // indent cannot parse the mixed ternary/JSX layout the legacy config tolerated
    files: [
      'pages/enforcement/update/views/components/subject-read.jsx',
      'pages/global-profile/components/asru-actions.jsx',
      'pages/reporting/views/components/metrics-filter.jsx',
      'pages/search/views/index.jsx'
    ],
    rules: { '@stylistic/indent': 'off' }
  },
  {
    files: ['pages/downloads/index.test.js'],
    rules: { 'n/no-extraneous-require': 'off' }
  }
];
