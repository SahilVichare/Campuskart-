import app from './app.js';
import { testDbConnection } from './config/db.js';
import { env, validateEnv } from './config/env.js';

async function startServer() {
  try {
    validateEnv();
    await testDbConnection();
    console.log(`Connected to MySQL database "${env.db.database}" on ${env.db.host}:${env.db.port}`);

    app.listen(env.port, () => {
      console.log(`Campus Kart API server listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    const details =
      err.message ||
      err.code ||
      (Array.isArray(err.errors)
        ? err.errors.map((e) => e.message || e.code).join('; ')
        : String(err));
    console.error('Failed to start Campus Kart API server:', details);
    process.exit(1);
  }
}

startServer();
