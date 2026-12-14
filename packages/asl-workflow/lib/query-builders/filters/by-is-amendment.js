module.exports = isAmendment => query => {
  if (isAmendment === true || isAmendment === 'true') {
    return query.whereJsonSupersetOf('data', { modelData: { status: 'active' } });
  }

  return query.where(builder => {
    builder.whereRaw(`data->'modelData'->>'status' != 'active'`);
    builder.orWhereRaw(`data->'modelData'->>'status' IS NULL`);
  });
};
