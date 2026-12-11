const path = require('path');
const { merge } = require('lodash');
const pages = path.dirname(require.resolve('@asl/pages/package.json'));
const defaults = require('@asl/service/ui/webpack.config');
const babelrc = require('@asl/service/.babelrc.json');
const isWatch = process.argv.includes('--watch');
const isDev = process.env.NODE_ENV === 'development' || (!process.env.NODE_ENV && isWatch);

const config = merge(
  defaults([
    {
      dir: pages,
      ignore: ['./pages/common/**', '**/pdf/**', '**/*.spec.js', '**/*.spec.jsx', '**/__tests__/**']
    },
    __dirname
  ]),
  {
    output: {
      path: path.resolve(__dirname, './public/js')
    },
    devtool: isDev ? 'source-map' : false,
    module: {
      rules: [
        {
          test: /\.jsx?$/,
          exclude: p => p.match(/node_modules/) &&
            !p.match(/@joefitter\/docx/) &&
            !p.match(/@asl/) &&
            !p.match(/bpk-/) &&
            !p.match(/@ukhomeoffice/),
          use: {
            loader: 'babel-loader',
            options: babelrc
          }
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader']
        }
      ]
    }
  }
);

module.exports = config;
