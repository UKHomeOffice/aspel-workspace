const qs = require('qs');
const fetch = require('r2');

module.exports = (root, defaults = {}) => {

  return (path, options = {}) => {

    const headers = Object.assign({}, defaults.headers, options.headers);
    const query = Object.assign({}, defaults.query, options.query);

    const normalisedOptions = Object.assign({}, defaults, options, { headers, query });

    const url = `${root}${path}?${qs.stringify(normalisedOptions.query)}`;

    return fetch(url, normalisedOptions).response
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
