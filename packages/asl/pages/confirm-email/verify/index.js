const { page } = require('@asl/service/ui');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const resend = require('../resend');

const expiryToSeconds = expiry => {
  const { iat, exp } = jwt.decode(jwt.sign({}, 'x', { expiresIn: expiry }));
  return exp - iat;
};

module.exports = settings => {
  const legacyTokenTtl = expiryToSeconds(settings.jwtExpiry || '7 days');
  const app = page({
    ...settings,
    root: __dirname
  });

  const verifyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20
  });

  app.use((req, res, next) => {
    res.locals.static.profile = req.user.profile;
    next();
  });

  app.use(resend());

  app.get('/', verifyLimiter, (req, res, next) => {
    jwt.verify(req.params.token, settings.jwt, (err, token) => {
      // tokens issued before expiry was enforced have no exp, so bound them by iat
      const legacyExpired = !err && token.exp === undefined &&
        !(typeof token.iat === 'number' && (token.iat + legacyTokenTtl) * 1000 > Date.now());
      const emailMismatch = !err && String(token.email || '').toLowerCase() !== String(req.user.profile.email || '').toLowerCase();
      if (err || legacyExpired || emailMismatch || token.id !== req.user.profile.id || token.action !== 'confirm-email') {
        req.log('error', {
          message: err ? err.message : 'Invalid token',
          token,
          profileId: req.user.profile.id
        });
        res.locals.static.verificationError = true;
        return next();
      }
      req.api('/me/confirm-email', { method: 'POST' })
        .then(() => {
          return req.user.refreshProfile();
        })
        .then(() => next())
        .catch(next);
    });
  });

  app.get('/', (req, res) => {
    res.sendResponse();
  });

  return app;
};
