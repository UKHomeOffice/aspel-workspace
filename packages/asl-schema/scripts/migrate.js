const knex = require('knex');
const dbConfig = require('../knexfile');

const environment = process.env.NODE_ENV || 'development';

if (!dbConfig[environment]) {
  console.error(`Unknown database environment: ${environment}`);
  process.exit(1);
}

const migrate = async () => {
  const db = knex(dbConfig[environment]);
  try {
    await db.migrate.latest();
  } finally {
    await db.destroy();
  }
};

migrate()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
