const path = require('path');
const express = require('express');
const nunjucks = require('nunjucks');
const sass = require('sass');

const app = express();

const PORT = process.env.PORT || 3000;

// assets is included so templates can `include` svg files from ../assets/images
const views = ['../templates', './views', '../assets'].map(p => path.resolve(__dirname, p));

// resolve the node_modules folder holding the govuk-frontend version this package depends on
const govukModules = path.resolve(path.dirname(require.resolve('govuk-frontend/package.json')), '..');

app.set('view engine', 'html');

nunjucks.configure(views, { express: app });

app.get('/styles/index.css', (req, res, next) => {
  try {
    const { css } = sass.compile(path.resolve(__dirname, '../assets/styles/index.scss'), {
      style: 'compressed',
      loadPaths: [govukModules]
    });
    res.type('css').send(css);
  } catch (err) {
    next(err);
  }
});

app.get('/', (req, res) => res.render('index'));

app.listen(PORT);
