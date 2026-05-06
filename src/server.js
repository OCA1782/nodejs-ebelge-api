const { config } = require('./config');
const { createPool } = require('./db/pool');
const { createApp } = require('./app');

const pool = createPool();
const app = createApp(pool);

const server = app.listen(config.port, () => {
  console.log(`E-Belge API running on http://localhost:${config.port}`);
  console.log(`Swagger UI: http://localhost:${config.port}/docs`);
});

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
