module.exports.asBool = value => [ 'true', '1', 'yes', 'y' ].includes(String(value).toLowerCase());

module.exports.getBackend = options => {
  const backend = options.backend || process.env.SESSION_BACKEND || 'lennym';
  return String(backend).trim().toLowerCase();
};
