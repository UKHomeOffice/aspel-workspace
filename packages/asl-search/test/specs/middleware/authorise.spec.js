const authorise = require('../../../lib/middleware/authorise');

const run = (middleware, req) => {
  return new Promise(resolve => middleware(req, {}, resolve));
};

describe('authorise middleware', () => {

  it('calls next without an error when the user is allowed', async () => {
    const can = jest.fn().mockResolvedValue(true);
    const err = await run(authorise('search.global'), { user: { can } });

    expect(err).toBeUndefined();
    expect(can).toHaveBeenCalledWith('search.global', {});
  });

  it('passes a 403 error when the user is not allowed', async () => {
    const can = jest.fn().mockResolvedValue(false);
    const err = await run(authorise('search.global'), { user: { can } });

    expect(err.status).toBe(403);
  });

  it('resolves task and subject from the request when given functions', async () => {
    const can = jest.fn().mockResolvedValue(true);
    const middleware = authorise(req => req.task, req => ({ establishmentId: req.establishmentId }));
    await run(middleware, { task: 'place.list', establishmentId: 91, user: { can } });

    expect(can).toHaveBeenCalledWith('place.list', { establishmentId: 91 });
  });

  it('fails closed when no task can be resolved', async () => {
    const can = jest.fn().mockResolvedValue(true);
    const err = await run(authorise(() => undefined), { user: { can } });

    expect(err.status).toBe(403);
    expect(can).not.toHaveBeenCalled();
  });

  it('fails closed when there is no user', async () => {
    const err = await run(authorise('search.global'), {});

    expect(err.status).toBe(403);
  });

  it('passes errors from the permissions check to next', async () => {
    const error = new Error('permissions service unavailable');
    const can = jest.fn().mockRejectedValue(error);
    const err = await run(authorise('search.global'), { user: { can } });

    expect(err).toBe(error);
  });

});
