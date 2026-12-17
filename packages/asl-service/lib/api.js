const qs = require('qs');

module.exports = (root, defaults = {}) => {

  return (path, options = {}) => {

    const headers = Object.assign({}, defaults.headers, options.headers);
    const query = Object.assign({}, defaults.query, options.query);

    const { json: jsonBody, query: _query, ...fetchOptions } = Object.assign({}, defaults, options);
    const normalisedOptions = { ...fetchOptions, headers, query };

    if (jsonBody !== undefined) {
      normalisedOptions.body = JSON.stringify(jsonBody);
      const merged = new Headers(headers);
      if (!merged.has('content-type')) {
        merged.set('content-type', 'application/json');
      }
      normalisedOptions.headers = merged;
    }

    const url = `${root}${path}?${qs.stringify(normalisedOptions.query)}`;

    return fetch(url, normalisedOptions)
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
