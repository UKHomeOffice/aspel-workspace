module.exports = [
  ...require('eslint-config-aspel/flat'),
  {
    // indent cannot parse the mixed ternary/JSX layout the legacy config tolerated
    files: ['ui/views/not-found.jsx'],
    rules: { '@stylistic/indent': 'off' }
  }
];
