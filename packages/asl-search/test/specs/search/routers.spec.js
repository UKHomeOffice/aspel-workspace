const express = require('express');
const request = require('supertest');

jest.mock('../../../lib/elasticsearch', () => ({ createESClient: () => ({}) }));

const mockScopedSearch = jest.fn();
jest.mock('../../../lib/search/establishment-scoped/search', () => {
  const factory = () => mockScopedSearch;
  factory.indexes = ['places'];
  return factory;
});

const mockGlobalSearch = jest.fn();
jest.mock('../../../lib/search/global/search', () => {
  const factory = () => mockGlobalSearch;
  factory.indexes = ['projects', 'profiles'];
  return factory;
});

const scopedRouter = require('../../../lib/search/establishment-scoped/router');
const globalRouter = require('../../../lib/search/global/router');

const searchResponse = {
  body: {
    hits: { hits: [{ _source: { name: 'Room' } }], total: { value: 1, relation: 'eq' } },
    statuses: [],
    filters: [],
    count: 1
  }
};

const createApp = (router, can) => {
  const app = express();
  app.use((req, res, next) => {
    req.user = { can };
    req.log = () => {};
    req.establishmentId = 91;
    next();
  });
  app.use(router({ es: {}, esClient: Promise.resolve({}) }));
  app.use((err, req, res) => res.status(err.status || 500).json({ message: err.message }));
  return app;
};

describe('establishment scoped search', () => {

  beforeEach(() => {
    mockScopedSearch.mockReset().mockResolvedValue(searchResponse);
  });

  it('checks place.list for the requested establishment and returns results when allowed', async () => {
    const can = jest.fn().mockResolvedValue(true);
    const res = await request(createApp(scopedRouter, can)).get('/places').expect(200);

    expect(can).toHaveBeenCalledWith('place.list', { establishmentId: 91 });
    expect(res.body.data[0].name).toBe('Room');
  });

  it('returns 403 and does not query the index when the user is not allowed', async () => {
    const can = jest.fn().mockResolvedValue(false);
    await request(createApp(scopedRouter, can)).get('/places').expect(403);

    expect(mockScopedSearch).not.toHaveBeenCalled();
  });

  it('returns 404 for an unknown index without checking permissions', async () => {
    const can = jest.fn().mockResolvedValue(true);
    await request(createApp(scopedRouter, can)).get('/profiles').expect(404);

    expect(can).not.toHaveBeenCalled();
  });

});

describe('global search', () => {

  beforeEach(() => {
    mockGlobalSearch.mockReset().mockResolvedValue(searchResponse);
  });

  it('checks search.global and returns results when allowed', async () => {
    const can = jest.fn().mockResolvedValue(true);
    await request(createApp(globalRouter, can)).get('/projects').expect(200);

    expect(can).toHaveBeenCalledWith('search.global', {});
  });

  it('returns 403 and does not query the index when the user is not allowed', async () => {
    const can = jest.fn().mockResolvedValue(false);
    await request(createApp(globalRouter, can)).get('/profiles').expect(403);

    expect(mockGlobalSearch).not.toHaveBeenCalled();
  });

  it('returns 404 for an unknown index', async () => {
    const can = jest.fn().mockResolvedValue(true);
    await request(createApp(globalRouter, can)).get('/nope').expect(404);
  });

});
