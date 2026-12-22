process.env.SNAKE_MAPPER = 'true';

const knex = require('knex');
const dbConfig = require('../knexfile');

const environment = process.env.NODE_ENV || 'development';

if (!dbConfig[environment]) {
  console.error(`Unknown database environment: ${environment}`);
  process.exit(1);
}

const seed = async () => {
  const db = knex(dbConfig[environment]);
  try {
    await db.seed.run();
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
