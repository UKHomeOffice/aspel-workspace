const knex = require('knex');
const path = require('path');
const { execFile } = require('child_process');
const dbConfig = require('../knexfile');

const runDeadlineTask = () => {
  const script = path.resolve(__dirname, '../bin/deadline-has-passed');
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [script], (error, stdout, stderr) => {
      if (stdout) {
        console.log(stdout);
      }
      if (stderr) {
        console.error(stderr);
      }
      return error ? reject(error) : resolve();
    });
  });
};

const seed = async () => {
  process.env.SNAKE_MAPPER = 'true';
  const db = knex(dbConfig.development);
  try {
    await db.seed.run();
    await runDeadlineTask();
  } finally {
    await db.destroy();
  }
};

seed()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
