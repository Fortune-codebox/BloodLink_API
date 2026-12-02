// This file is CommonJS (.cjs) — do NOT change to ESM as it exists ONLY for sequelize-cli (migrations + seeders).
// The app itself uses config/database.js (ESM).

require('dotenv').config();

const base = {
  username: process.env.DB_USER,
  password: process.env.DB_PASS,        // ← matches your .env variable name
  database: process.env.DB_NAME,
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  dialect: process.env.DB_DIALECT || 'mysql',
  logging: false,
};

module.exports = {
  development: {
    ...base,
  },
  test: {
    ...base,
    database: process.env.DB_NAME_TEST || `${process.env.DB_NAME}_test`,
  },
  production: {
    ...base,
    database: process.env.DB_NAME_PROD || process.env.DB_NAME,
    logging: false,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
  },
};