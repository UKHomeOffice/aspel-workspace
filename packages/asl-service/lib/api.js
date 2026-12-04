const qs = require('qs');
const fetch = require('r2');

const NotFoundError = require('../errors/not-found');

const decode = value => {
  try {
    return decodeURIComponent(value);
  } catch (e) {
    return null;
  }
};

// Request paths are often built from user-supplied route params. Refuse any path that could be
// normalised or parsed into a different API endpoint than the one the caller intended.
const isSafePath = path => {
  // eslint-disable-next-line no-control-regex
  if (typeof path !== 'string' || /[?#\\\x00-\x1f]/.test(path)) {
    return false;
  }
  let current = path;
  for (let i = 0; i < 3; i++) {
    if (/%2f|%5c/i.test(current)) {
      return false;
    }
    const decoded = decode(current);
    if (decoded === null) {
      return false;
    }
    if (decoded.split(/[/\\]/).some(segment => segment === '.' || segment === '..')) {
      return false;
    }
    if (decoded === current) {
      break;
    }
    current = decoded;
  }
  return true;
};

module.exports = (root, defaults = {}) => {

  return (path, options = {}) => {

    if (!isSafePath(path)) {
      return Promise.reject(new NotFoundError());
    }

    const headers = Object.assign({}, defaults.headers, options.headers);
    const query = Object.assign({}, defaults.query, options.query);

    const fetchOptions = Object.assign({}, defaults, options, { headers, query });

    const url = `${root}${path}?${qs.stringify(fetchOptions.query)}`;

    return fetch(url, fetchOptions).response
      .then(response => {
        return response.json()
          .then(json => {
            if (response.status > 399) {
              console.error(`${response.status} from ${url}`);
              const err = new Error(`${url}: ${json.message}`);
              err.status = response.status;
              err.retryAfter = response.headers.get('retry-after');
              Object.assign(err, json);
              throw err;
            }
            return json;
          })
          .then(json => {
            return {
              url,
              status: response.status,
              json: json
            };
          });
      });

  };

};
