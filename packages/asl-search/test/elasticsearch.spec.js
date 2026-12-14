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

  beforeAll(async () => {
    server = http.createServer((req, res) => {
      received.push(req.headers);
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ count: 0 }));
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    endpoint = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(() => server.close());

  const lastHeaders = () => received[received.length - 1];

  test('signs with static keys when AWS_ES_KEY is set (ACP behaviour)', async () => {
    const client = await createESClient(settings(endpoint, { key: 'STATICKEY', secret: 'static-secret' }));
    await client.count({ index: 'tasks' });

    const headers = lastHeaders();
    expect(headers.authorization).toMatch(/^AWS4-HMAC-SHA256 Credential=STATICKEY\/\d{8}\/eu-west-2\/es\/aws4_request/);
    expect(headers['x-amz-security-token']).toBeUndefined();
  });

  test('signs with the credential chain, including the session token, when only the endpoint is set', async () => {
    let calls = 0;
    const credentialProvider = () => async () => {
      calls += 1;
      return { accessKeyId: `TEMPKEY${calls}`, secretAccessKey: 'temp-secret', sessionToken: `token-${calls}` };
    };

    const client = await createESClient(settings(endpoint), { credentialProvider });

    await client.count({ index: 'tasks' });
    expect(lastHeaders().authorization).toMatch(/Credential=TEMPKEY1\/\d{8}\/eu-west-2\/es\/aws4_request/);
    expect(lastHeaders()['x-amz-security-token']).toBe('token-1');

    // rotated credentials are picked up on the next request
    await client.count({ index: 'tasks' });
    expect(lastHeaders().authorization).toMatch(/Credential=TEMPKEY2\//);
    expect(lastHeaders()['x-amz-security-token']).toBe('token-2');
  });

  test('supports the callback style', async () => {
    const credentialProvider = () => async () => ({ accessKeyId: 'CBKEY', secretAccessKey: 's', sessionToken: 't' });
    const client = await createESClient(settings(endpoint), { credentialProvider });

    await new Promise((resolve, reject) => {
      client.count({ index: 'tasks' }, (err) => (err ? reject(err) : resolve()));
    });
    expect(lastHeaders().authorization).toMatch(/Credential=CBKEY\//);
  });

  test('passes credential errors back to the caller', async () => {
    const credentialProvider = () => async () => {
      throw new Error('no credentials');
    };
    const client = await createESClient(settings(endpoint), { credentialProvider });
    await expect(client.count({ index: 'tasks' })).rejects.toThrow(/no credentials/);
  });

  test('does not sign when no AWS settings are present (local)', async () => {
    const local = await createESClient({ ...settings(undefined), local: { client: { node: endpoint, maxRetries: 0 } } });
    await local.count({ index: 'tasks' });
    expect(lastHeaders().authorization).toBeUndefined();
  });
});
