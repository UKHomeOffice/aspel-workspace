const { UnauthorisedError } = require('../errors');

// Checks the requesting user's permissions with the permissions service.
// `task` and `subject` can be values or functions of req. Fails closed if no task is resolved.
module.exports = (task, subject = {}) => (req, res, next) => {
  const resolvedTask = typeof task === 'function' ? task(req) : task;
  const resolvedSubject = typeof subject === 'function' ? subject(req) : subject;

  if (!resolvedTask || !req.user || typeof req.user.can !== 'function') {
    return next(new UnauthorisedError());
  }

  return Promise.resolve()
    .then(() => req.user.can(resolvedTask, resolvedSubject))
    .then(allowed => allowed ? next() : next(new UnauthorisedError()))
    .catch(next);
};
