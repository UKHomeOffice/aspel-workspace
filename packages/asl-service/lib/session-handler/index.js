const session = require('express-session');
const {RedisStore} = require('connect-redis');
const createRedisClient = require('./create-redis-client');
const {asBool, getBackend} = require('./utils');

module.exports = options => {
  if (!options?.secret) {
    throw new Error('Session `secret` is required');
  }

  const backend = getBackend(options);
  const tlsDefault = backend === 'elasticache' || backend === 'builtin' || backend === 'inbuilt';
  const redisClient = createRedisClient({
    ...options,
    tls: options.tls === undefined ? tlsDefault : options.tls
  });

  const cookieSecure = options.cookie?.secure ?? (
    options.cookieSecure === undefined
      ? (process.env.SESSION_COOKIE_SECURE === undefined ? true : asBool(process.env.SESSION_COOKIE_SECURE))
      : asBool(options.cookieSecure)
  );

  const cookieOptions = {
    ...(options.cookie || {}),
    secure: cookieSecure,
    httpOnly: options.cookie?.httpOnly ?? true
  };

  return session({
    secret: options.secret,
    name: options.name,
    cookie: cookieOptions,
    resave: options.resave ?? false,
    saveUninitialized: options.saveUninitialized ?? false,
    rolling: options.rolling,
    proxy: options.proxy,
    unset: options.unset,
    store: new RedisStore({
      client: redisClient,
      prefix: options.prefix || 'sess:'
    })
  });
};
