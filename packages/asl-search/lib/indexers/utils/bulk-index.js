module.exports = async (client, params) => {
  const { body } = await client.bulk(params);
  if (body.errors) {
    const errors = body.items.flatMap(item =>
      Object.values(item).filter(result => result.error).map(result => result.error)
    );
    throw new Error(`Bulk indexing failed: ${JSON.stringify(errors)}`);
  }
};
