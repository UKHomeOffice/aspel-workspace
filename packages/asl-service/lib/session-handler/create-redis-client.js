const { createClient } = require('redis');
const { asBool } = require('./utils');

module.exports = options => {
  const config = {
    disableOfflineQueue: true,
    username: options.username || process.env.REDIS_USERNAME,
    password: options.password || process.env.REDIS_PASSWORD
  };

  if (options.url || process.env.REDIS_URL) {
    config.url = options.url || process.env.REDIS_URL;
  } else {
    config.socket = {
      host: options.host,
      port: Number(options.port || process.env.REDIS_PORT || 6379),
      tls: asBool(options.tls) ? {} : undefined
    };
  }

  const client = createClient(config);
  client.on('error', err => {
    console.error('Session Redis client error', err);
  });
  client.connect().catch(err => {
    console.error('Session Redis client connection failed', err);
  });

  return client;
};
