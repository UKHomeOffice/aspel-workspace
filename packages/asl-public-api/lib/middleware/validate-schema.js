module.exports = (modelOrName, data) => (req, res, next) => {
  const Model = typeof modelOrName === 'string' ? req.models[modelOrName] : modelOrName;

  const err = Model.validate(
    data || {
      ...req.body.data,
      establishmentId: req.establishment.id
    }
  );

  return err ? next(err) : next();
};
