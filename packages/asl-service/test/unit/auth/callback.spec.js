const assert = require('assert');
const http = require('http');
const express = require('express');
const sinon = require('sinon');
const Keycloak = require('keycloak-connect');
const auth = require('../../../lib/auth');

describe('Keycloak authentication callback issuer', () => {
  const issuer = 'http://keycloak:8180/realms/asl-dev';
  let server;
  let getGrantFromCode;

  const start = requireIssuerInCallback => new Promise(resolve => {
    getGrantFromCode = sinon.stub(Keycloak.prototype, 'getGrantFromCode').resolves({});
    sinon.stub(Keycloak.prototype, 'protect').returns((req, res) => res.send(req.query.iss || 'no issuer'));
    const app = express();
    app.use((req, res, next) => {
      req.session = {};
      next();
    });
    app.use(auth({
      url: 'http://keycloak:8180/',
      realm: 'asl-dev',
      client: 'asl-dev-connect',
      secret: 'test-secret',
      requireIssuerInCallback
    }).middleware());
    server = app.listen(resolve);
  });

  const request = path => new Promise((resolve, reject) => {
    http.get({ hostname: '127.0.0.1', port: server.address().port, path, agent: false }, res => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, location: res.headers.location, body }));
    }).on('error', reject);
  });

  afterEach(done => server.close(() => {
    sinon.restore();
    done();
  }));

  it('validates the issuer before exchanging the code and removes protocol parameters from the redirect', async () => {
    await start(true);
    const res = await request(`/page?tab=details&auth_callback=1&code=test-code&state=test-state&session_state=test-session&iss=${encodeURIComponent(issuer)}`);
    assert.strictEqual(res.status, 302);
    assert.strictEqual(res.location, '/page?tab=details');
    assert.strictEqual(getGrantFromCode.callCount, 1);
    assert.strictEqual(getGrantFromCode.firstCall.args[0], 'test-code');
  });

  for (const value of ['https://other.example/realms/asl-dev', '', `${issuer}/`]) {
    it(`rejects an invalid issuer: ${value || '(empty)'}`, async () => {
      await start();
      const res = await request(`/page?auth_callback=1&code=test-code&iss=${encodeURIComponent(value)}`);
      assert.strictEqual(res.status, 400);
      assert.strictEqual(getGrantFromCode.called, false);
    });
  }

  it('rejects duplicate issuer parameters', async () => {
    await start();
    const res = await request(`/page?auth_callback=1&code=test-code&iss=${encodeURIComponent(issuer)}&iss=${encodeURIComponent(issuer)}`);
    assert.strictEqual(res.status, 400);
    assert.strictEqual(getGrantFromCode.called, false);
  });

  it('rejects structured issuer parameters', async () => {
    await start();
    const res = await request(`/page?auth_callback=1&code=test-code&iss%5B%5D=${encodeURIComponent(issuer)}`);
    assert.strictEqual(res.status, 400);
    assert.strictEqual(getGrantFromCode.called, false);
  });

  it('rejects a missing issuer when required', async () => {
    await start(true);
    const res = await request('/page?auth_callback=1&code=test-code');
    assert.strictEqual(res.status, 400);
    assert.strictEqual(getGrantFromCode.called, false);
  });

  it('permits a missing issuer by default', async () => {
    await start();
    const res = await request('/page?auth_callback=1&code=test-code&tab=details');
    assert.strictEqual(res.status, 302);
    assert.strictEqual(res.location, '/page?tab=details');
    assert.strictEqual(getGrantFromCode.callCount, 1);
  });

  it('rejects a mismatched issuer when required', async () => {
    await start(true);
    const res = await request('/page?auth_callback=1&code=test-code&iss=https%3A%2F%2Fother.example');
    assert.strictEqual(res.status, 400);
    assert.strictEqual(getGrantFromCode.called, false);
  });

  it('validates issuer on error callbacks before invoking the adapter', async () => {
    await start();
    const res = await request('/page?auth_callback=1&error=access_denied&iss=https%3A%2F%2Fother.example');
    assert.strictEqual(res.status, 400);
    assert.strictEqual(getGrantFromCode.called, false);
  });

  it('does not alter issuer parameters on ordinary requests', async () => {
    await start();
    const res = await request('/page?iss=ordinary-value');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body, 'ordinary-value');
    assert.strictEqual(getGrantFromCode.called, false);
  });
});
