module.exports = [
  { ignores: ['dist', '.tmp', 'pages/common/assets/.js/', 'pages/**/tests/', 'pages/**/*.spec.jsx'] },
  ...require('eslint-config-aspel/flat'),
  { rules: { 'no-warning-comments': 'error' } },
  {
    // indent cannot parse the mixed ternary/JSX layout the legacy config tolerated
    files: [
      '**/*.jsx',
      'pages/category-e/course/middleware/model-from-course.js',
      'pages/pil/procedures/schema/index.js',
      'pages/project-version/middleware/index.js',
      'pages/project-version/read/js/index.js',
      'pages/project-version/update/js/index.js',
      'pages/retrospective-assessment/update/js/index.js',
      'pages/rops/update/schema/index.js'
    ],
    rules: { '@stylistic/indent': 'off' }
  },
  {
    files: ['pages/task/read/views/components/task-detail-components/useTaskStatic.jsx'],
    rules: { 'check-file/filename-naming-convention': 'off' }
  }
];
