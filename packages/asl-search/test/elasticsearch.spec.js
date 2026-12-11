const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createESClient } = require('../lib/elasticsearch');

const settings = (node, credentials = {}) => ({
  aws: {
    region: 'eu-west-2',
    credentials,
    client: { node, maxRetries: 0, requestTimeout: 2000 }
  },
  local: {
    client: { node, maxRetries: 0, requestTimeout: 2000 }
  }
});

describe('createESClient', () => {
  let server;
  let endpoint;
  const received = [];

  before(async () => {
    server = http.createServer((req, res) => {
      received.push(req.headers);
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ count: 0 }));
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    endpoint = `http://127.0.0.1:${server.address().port}`;
  });

  after(() => server.close());

  const lastHeaders = () => received[received.length - 1];

  it('signs with static keys when AWS_ES_KEY is set (ACP behaviour)', async () => {
    const client = await createESClient(settings(endpoint, { key: 'STATICKEY', secret: 'static-secret' }));
    await client.count({ index: 'tasks' });

    const headers = lastHeaders();
    assert.match(headers.authorization, /^AWS4-HMAC-SHA256 Credential=STATICKEY\/\d{8}\/eu-west-2\/es\/aws4_request/);
    assert.equal(headers['x-amz-security-token'], undefined);
  });

  it('signs with the credential chain, including the session token, when only the endpoint is set', async () => {
    let calls = 0;
    const credentialProvider = () => async () => {
      calls += 1;
      return { accessKeyId: `TEMPKEY${calls}`, secretAccessKey: 'temp-secret', sessionToken: `token-${calls}` };
    };

    const client = await createESClient(settings(endpoint), { credentialProvider });

    await client.count({ index: 'tasks' });
    assert.match(lastHeaders().authorization, /Credential=TEMPKEY1\/\d{8}\/eu-west-2\/es\/aws4_request/);
    assert.equal(lastHeaders()['x-amz-security-token'], 'token-1');

    // rotated credentials are picked up on the next request
    await client.count({ index: 'tasks' });
    assert.match(lastHeaders().authorization, /Credential=TEMPKEY2\//);
    assert.equal(lastHeaders()['x-amz-security-token'], 'token-2');
  });

  it('supports the callback style', async () => {
    const credentialProvider = () => async () => ({ accessKeyId: 'CBKEY', secretAccessKey: 's', sessionToken: 't' });
    const client = await createESClient(settings(endpoint), { credentialProvider });

    await new Promise((resolve, reject) => {
      client.count({ index: 'tasks' }, (err) => (err ? reject(err) : resolve()));
    });
    assert.match(lastHeaders().authorization, /Credential=CBKEY\//);
  });

  it('passes credential errors back to the caller', async () => {
    const credentialProvider = () => async () => {
      throw new Error('no credentials');
    };
    const client = await createESClient(settings(endpoint), { credentialProvider });
    await assert.rejects(client.count({ index: 'tasks' }), /no credentials/);
  });

  it('does not sign when no AWS settings are present (local)', async () => {
    const local = await createESClient({ ...settings(undefined), local: { client: { node: endpoint, maxRetries: 0 } } });
    await local.count({ index: 'tasks' });
    assert.equal(lastHeaders().authorization, undefined);
  });
});
