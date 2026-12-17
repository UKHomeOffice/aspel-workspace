const { get } = require('lodash');
const { Router } = require('express');

module.exports = (settings = {}) => {
  const router = Router();

  const ping = async url => {
    if (!url) {
      return false;
    }
    try {
      const response = await fetch(`${url}/healthcheck`, { signal: AbortSignal.timeout(5000) });
      return response.status === 200 ? false : { url, status: response.status };
    } catch (e) {
      return { url, status: null };
    }
  };

  router.get('/ready', async (req, res, next) => {
    try {
      const services = [
        settings.api,
        settings.workflow,
        get(settings, 'auth.permissions')
      ];
      const down = (await Promise.all(services.map(ping))).filter(Boolean);
      if (down.length) {
        res.status(500);
        return res.json({ status: 'failed', down });
      }
      res.json({ status: 'ok' });
    } catch (e) {
      next(e);
    }
  });

  router.get('/', (req, res, next) => {
    return Promise.resolve()
      .then(() => {
        if (settings.healthcheck && typeof settings.healthcheck === 'function') {
          return settings.healthcheck();
        }
      })
      .then(() => {
        res.json({ status: 'ok' });
      })
      .catch(next);
  });

  return router;
};
