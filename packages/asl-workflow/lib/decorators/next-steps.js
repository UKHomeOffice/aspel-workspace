const getNextStepsForUser = require('../flow/get-next-steps-for-user');
const { resubmitted } = require('../flow/status');

module.exports = _settings => {

  return (c, user) => {

    if (!user || !user.profile) {
      return c;
    }

    return getNextStepsForUser(c, user.profile)
      .then(nextSteps => {
        return {
          ...c,
          nextSteps:
            c.data.model === 'project' && c.data.action === 'grant'
              ? nextSteps.filter(s => s.id !== resubmitted.id)
              : nextSteps
        };
      });

  };

};
