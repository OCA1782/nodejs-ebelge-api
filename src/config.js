require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/ebelge_db',
  apiKey: process.env.API_KEY || 'dev-secret-api-key'
};

module.exports = { config };
