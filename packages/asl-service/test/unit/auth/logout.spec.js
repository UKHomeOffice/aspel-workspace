const assert = require('assert');
const http = require('http');
const express = require('express');
const sinon = require('sinon');
const Keycloak = require('keycloak-connect');
const auth = require('../../../lib/auth');

describe('Keycloak logout', () => {
  let server;
  let destroyError;
  let grant;
  let destroyed;
  let hasSession;

  beforeEach(done => {
    destroyed = false;
    hasSession = true;
    destroyError = null;
    grant = { id_token: { token: 'test-id-token' } };
    sinon.stub(Keycloak.prototype, 'middleware').returns((req, res, next) => {
      req.kauth = { grant };
      next();
    });
    sinon.stub(Keycloak.prototype, 'protect').returns((req, res, next) => next());
    const app = express();
    app.use((req, res, next) => {
      req.session = hasSession ? {
        destroy: callback => {
          destroyed = true;
          callback(destroyError);
        }
      } : undefined;
      next();
    });
    app.use(auth({ url: 'http://keycloak:8180', realm: 'asl-dev', client: 'asl-dev-connect', secret: 'test-secret' }).middleware());
    app.use((err, req, res, next) => res.status(500).send(err.message));
    server = app.listen(done);
  });

  afterEach(done => server.close(() => {
    sinon.restore();
    done();
  }));

  const logout = headers => new Promise((resolve, reject) => {
    http.get({ hostname: '127.0.0.1', port: server.address().port, path: '/logout', headers, agent: false }, res => {
      res.resume();
      res.on('end', () => resolve(res));
    }).on('error', reject);
  });

  it('passes the ID token to Keycloak before destroying the session', async () => {
    const res = await logout({ referer: 'http://localhost:8080/' });
    const url = new URL(res.headers.location);
    assert.strictEqual(res.statusCode, 302);
    assert.strictEqual(url.searchParams.get('id_token_hint'), 'test-id-token');
    assert.strictEqual(url.searchParams.get('client_id'), 'asl-dev-connect');
    assert.strictEqual(url.searchParams.get('post_logout_redirect_uri'), 'http://localhost:8080/');
    assert.strictEqual(destroyed, true);
  });

  it('does not send an undefined redirect when no referer or token exists', async () => {
    grant = undefined;
    const res = await logout();
    const url = new URL(res.headers.location);
    assert.strictEqual(res.statusCode, 302);
    assert.strictEqual(url.searchParams.has('id_token_hint'), false);
    assert.strictEqual(url.searchParams.has('post_logout_redirect_uri'), false);
    assert.strictEqual(url.searchParams.get('client_id'), 'asl-dev-connect');
  });

  it('surfaces errors destroying the session', async () => {
    destroyError = new Error('session store unavailable');
    const res = await logout();
    assert.strictEqual(res.statusCode, 500);
    assert.strictEqual(res.headers.location, undefined);
  });

  it('uses the origin when no referer exists', async () => {
    const res = await logout({ origin: 'http://localhost:8080' });
    const url = new URL(res.headers.location);
    assert.strictEqual(res.statusCode, 302);
    assert.strictEqual(url.searchParams.get('post_logout_redirect_uri'), 'http://localhost:8080');
    assert.strictEqual(destroyed, true);
  });

  it('redirects to Keycloak when no session exists', async () => {
    hasSession = false;
    grant = undefined;
    const res = await logout();
    const url = new URL(res.headers.location);
    assert.strictEqual(res.statusCode, 302);
    assert.strictEqual(url.searchParams.get('client_id'), 'asl-dev-connect');
    assert.strictEqual(url.searchParams.has('id_token_hint'), false);
    assert.strictEqual(destroyed, false);
  });
});
