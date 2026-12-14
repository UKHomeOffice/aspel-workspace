const { pipeline } = require('stream');
const through = require('through2');

module.exports = (iterator, initial) => stream => {
  let current = initial;

  return new Promise((resolve, reject) => {
    pipeline(
      stream,
      through.obj((data, enc, callback) => {
        current = iterator(current, data);
        callback();
      }),
      err => {
        if (err) {
          return reject(err);
        }
        resolve(current);
      }
    );
  });
};
