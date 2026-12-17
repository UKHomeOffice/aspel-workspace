const { pick } = require('lodash');

module.exports = ({ emailServiceHost }) => notification => {
  const params = {
    method: 'POST',
    headers: { 'Content-type': 'application/json' },
    body: JSON.stringify(pick(notification, 'to', 'name', 'subject', 'html'))
  };
  return fetch(`${emailServiceHost}/custom`, params);
};
