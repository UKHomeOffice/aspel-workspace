const http = require('node:http');
const { Readable } = require('node:stream');
const { Client } = require('@elastic/elasticsearch');

jest.mock('../lib/indexers/tasks/decorators', () => jest.fn(async () => ({})));
jest.mock('../lib/indexers/projects-content/extract-content', () => jest.fn(() => ''));
jest.mock('../lib/logger', () => ({
  info: jest.fn(),
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
}));

const indexTasks = require('../lib/indexers/tasks');
const indexProjects = require('../lib/indexers/projects');
const indexProjectContent = require('../lib/indexers/projects-content');

const logger = { info: jest.fn(), debug: jest.fn(), error: jest.fn() };

function taskDb(tasks) {
  const query = {
    select: () => query,
    from: () => query,
    whereNot: () => query,
    where: () => query,
    stream: () => Readable.from(tasks)
  };
  return query;
}

function projectDb(projects) {
  return {
    Project: {
      knex: () => ({
        raw: () => ({ stream: () => Readable.from(projects) })
      })
    }
  };
}

describe('indexer bulk requests', () => {
  let server;
  let client;
  let requests;
  let bulkResponse;
  let bulkStatus;

  beforeAll(async () => {
    server = http.createServer((req, res) => {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        requests.push({ path: req.url, body });
        res.setHeader('content-type', 'application/json');
        if (req.url.startsWith('/_bulk')) {
          res.statusCode = bulkStatus;
          res.end(JSON.stringify(bulkResponse));
        } else {
          res.end(JSON.stringify({}));
        }
      });
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    client = new Client({ node: `http://127.0.0.1:${server.address().port}`, maxRetries: 0 });
  });

  afterAll(async () => {
    await client.close();
    await new Promise(resolve => server.close(resolve));
  });

  beforeEach(() => {
    requests = [];
    bulkStatus = 200;
    bulkResponse = { errors: false, items: [] };
  });

  const project = {
    id: 'project-1',
    establishmentId: 'est-1',
    licenceHolderId: 'profile-1',
    versionData: {}
  };

  const indexers = [
    ['tasks', () => indexTasks({
      aslSchema: {},
      taskflowDb: taskDb([{ id: 'task-1', type: 'application', data: {} }]),
      esClient: client,
      logger
    }), 'task-1'],
    ['projects', () => indexProjects(projectDb([project]), client), 'project-1'],
    ['projects-content', () => indexProjectContent(projectDb([project]), client), 'project-1']
  ];

  test.each(indexers)('%s sends typeless bulk metadata', async (index, run, id) => {
    await expect(run()).resolves.toBe(1);
    const request = requests.find(({ path }) => path.startsWith('/_bulk'));
    const lines = request.body.trim().split('\n').map(line => JSON.parse(line));
    expect(lines[0]).toEqual({ index: { _index: index, _id: id } });
    expect(lines[1].id).toBe(id);
    expect(requests.some(({ path }) => path.startsWith(`/${index}/_refresh`))).toBe(true);
  });

  test.each(indexers)('%s fails on bulk item errors without refreshing', async (index, run) => {
    bulkResponse = {
      errors: true,
      items: [{ index: { error: { type: 'mapper_parsing_exception', reason: 'invalid field' } } }]
    };
    await expect(run()).rejects.toThrow('mapper_parsing_exception');
    expect(requests.some(({ path }) => path.includes('_refresh'))).toBe(false);
  });

  test.each(indexers)('%s fails on bulk transport errors', async (index, run) => {
    bulkStatus = 400;
    bulkResponse = { error: { type: 'illegal_argument_exception', reason: 'bad bulk' }, status: 400 };
    await expect(run()).rejects.toThrow();
    expect(requests.some(({ path }) => path.includes('_refresh'))).toBe(false);
  });

  test.each([
    ['tasks', 500, count => indexTasks({
      aslSchema: {},
      taskflowDb: taskDb(Array.from({ length: count }, (_, i) => ({ id: String(i), data: {} }))),
      esClient: client,
      logger
    })],
    ['projects', 500, count => indexProjects(projectDb(Array.from({ length: count }, () => project)), client)],
    ['projects-content', 100, count => indexProjectContent(projectDb(Array.from({ length: count }, () => project)), client)]
  ])('%s stops when a full batch fails', async (index, batchSize, run) => {
    bulkResponse = { errors: true, items: [{ index: { error: { reason: 'failed batch' } } }] };
    await expect(run(batchSize + 1)).rejects.toThrow('failed batch');
    expect(requests.filter(({ path }) => path.startsWith('/_bulk'))).toHaveLength(1);
    expect(requests.some(({ path }) => path.includes('_refresh'))).toBe(false);
  });

  test('tasks flush a full batch and the remaining documents', async () => {
    const tasks = Array.from({ length: 501 }, (_, i) => ({ id: String(i), data: {} }));
    await expect(indexTasks({ aslSchema: {}, taskflowDb: taskDb(tasks), esClient: client, logger }))
      .resolves.toBe(501);
    const batches = requests.filter(({ path }) => path.startsWith('/_bulk'));
    expect(batches.map(({ body }) => body.trim().split('\n').length)).toEqual([1000, 2]);
  });
});
