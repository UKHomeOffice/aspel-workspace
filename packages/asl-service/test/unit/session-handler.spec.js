const assert = require('assert');
const proxyquire = require('proxyquire');

describe('session handler cookie secure option', () => {
  const loadSessionHandler = () => {
    let capturedOptions;
    const expressSession = options => {
      capturedOptions = options;
      return () => {};
    };

    class RedisStore {
      constructor(options) {
        this.options = options;
      }
    }

    const sessionHandler = proxyquire('../../lib/session-handler', {
      'express-session': expressSession,
      'connect-redis': { RedisStore },
      './create-redis-client': () => ({})
    });

    return {
      sessionHandler,
      getCapturedOptions: () => capturedOptions
    };
  };

  it('coerces string cookieSecure FALSE to boolean false', () => {
    const { sessionHandler, getCapturedOptions } = loadSessionHandler();
    sessionHandler({ secret: 'test-secret', cookieSecure: 'FALSE' });
    assert.strictEqual(getCapturedOptions().cookie.secure, false);
  });

  it('coerces string cookieSecure TRUE to boolean true', () => {
    const { sessionHandler, getCapturedOptions } = loadSessionHandler();
    sessionHandler({ secret: 'test-secret', cookieSecure: 'TRUE' });
    assert.strictEqual(getCapturedOptions().cookie.secure, true);
  });
});
