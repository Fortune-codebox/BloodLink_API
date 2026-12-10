// src/scripts/sync.js
//
// Creates/updates all tables from your models.
// Use this BEFORE seeding (seeders need tables to exist).
//
// Usage:
//   node src/scripts/sync.js            → create tables if missing (safe)
//   node src/scripts/sync.js --alter    → alter tables to match models (dev)
//   node src/scripts/sync.js --force    → DROP + recreate everything (nuclear)
//
// Never run this in production — use migrations instead.

import sequelize from '../config/database.js';
import '../models/index.js';

const args = process.argv.slice(2);
const force = args.includes('--force');
const alter = !force && args.includes('--alter');

async function sync() {
  // Production guard — sync can drop columns
  // if (process.env.NODE_ENV === 'production') {
  //   console.error('Refusing to sync in production. Run migrations instead.');
  //   process.exit(1);
  // }

  try {
    await sequelize.authenticate();
    console.log(`Connected to: ${process.env.DB_NAME} (${process.env.DB_HOST})`);

    if (force) {
      console.log('force: true — dropping and recreating ALL tables');
      await sequelize.sync({ force: true });
    } else if (alter) {
      console.log('alter: true — altering tables to match models');
      await sequelize.sync({ alter: true });
    } else {
      console.log('syncing (create-if-missing only)');
      await sequelize.sync();
    }

    console.log('Sync complete');
    await sequelize.close();
    process.exit(0);

  } catch (err) {

    console.error('Sync failed:');
    console.error(err.message || err);
    if (err.original) console.error('   SQL error:', err.original.message);
    await sequelize.close().catch(() => {});
    process.exit(1);
  }
}

sync();
