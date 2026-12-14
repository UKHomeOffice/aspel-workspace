const { pick } = require('lodash');

module.exports = ({ models }) => ({ action, data }, transaction) => {

  const { Permission, Project } = models;

  const modelData = data && pick(data, Object.keys(Permission.jsonSchema.properties));

  if (action === 'update') {
    return Permission.query(transaction)
      .patch({ role: modelData.role })
      .where({profileId: modelData.profileId, establishmentId: modelData.establishmentId})
      .returning('*');
  }

  if (action === 'delete') {
    return Permission.query(transaction).hardDelete()
      .where({profileId: modelData.profileId, establishmentId: modelData.establishmentId})
      .returning('*')
      .then(result => {
        return Project.query(transaction)
          .delete()
          .where({licenceHolderId: modelData.profileId, establishmentId: modelData.establishmentId, status: 'inactive'})
          .then(() => result);
      });
  }

  return Promise.reject(new Error(`Unknown action: ${action}`));
};
