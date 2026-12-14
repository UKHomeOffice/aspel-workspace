const { UnauthorisedError } = require('@asl/service/errors');

module.exports = (...roles) => {
  const normalisedRoles = roles.map(role => `asru${role[0].toUpperCase()}${role.substring(1)}`);

  return (req, res, next) => {
    return !normalisedRoles.find(role => !!req.user.profile[role])
      ? next(new UnauthorisedError())
      : next();
  };
};
