const Cache = require('apicache');
const redis = require('redis');

const asBool = value => [ 'true', '1', 'yes', 'y' ].includes(String(value).toLowerCase());

module.exports = settings => {
  if (!settings.cache) {
    return (req, res, next) => next();
  }

  const options = {
    appendKey: req => req.user.id
  };

  if (settings.redis?.url || settings.redis?.host) {
    const config = {
      username: settings.redis.username,
      password: settings.redis.password
    };

    if (settings.redis.url) {
      config.url = settings.redis.url;
    } else {
      config.socket = {
        host: settings.redis.host,
        port: settings.redis.port,
        tls: asBool(settings.redis.tls) ? {} : undefined
      };
    }

    const redisClient = redis.createClient(config);
    redisClient.on('error', e => {
      console.error(`Redis failed with error: ${e.message} - falling back to in-memory cache store`);
    });
    options.redisClient = redisClient;
  }

  // exclude allowed actions endpoint from cache
  // it is called infrequently, but needs to be responsive to change when it is called
  const nopes = [
    '/'
  ];
  return Cache.options(options).middleware(settings.cache, (req, res) => !nopes.includes(req.path));
};
