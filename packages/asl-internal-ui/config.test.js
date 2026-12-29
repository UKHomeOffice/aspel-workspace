const assert = require('node:assert/strict');
// eslint-disable-next-line implicit-dependencies/no-implicit
const { test } = require('node:test');

test('Redis session configuration supports opt-in TLS', () => {
  const keys = ['REDIS_HOST', 'REDIS_PORT', 'REDIS_PASSWORD', 'REDIS_TLS'];
  const original = Object.fromEntries(keys.map(key => [key, process.env[key]]));

  const loadConfig = () => {
    delete require.cache[require.resolve('./config')];
    return require('./config');
  };

  try {
    process.env.REDIS_HOST = 'redis.example.test';
    process.env.REDIS_PORT = '6379';
    process.env.REDIS_PASSWORD = 'test@password:123';

    delete process.env.REDIS_TLS;
    let config = loadConfig();
    assert.equal(config.session.url, undefined);
    assert.equal(config.session.host, 'redis.example.test');
    assert.equal(config.session.password, 'test@password:123');

    process.env.REDIS_TLS = 'TRUE';
    config = loadConfig();
    const url = new URL(config.session.url);
    assert.equal(url.protocol, 'rediss:');
    assert.equal(url.hostname, 'redis.example.test');
    assert.equal(url.port, '6379');
    assert.equal(decodeURIComponent(url.password), 'test@password:123');

    delete process.env.REDIS_HOST;
    assert.throws(() => loadConfig(), /REDIS_HOST is required/);
  } finally {
    for (const key of keys) {
      if (original[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = original[key];
      }
    }
    delete require.cache[require.resolve('./config')];
  }
});
