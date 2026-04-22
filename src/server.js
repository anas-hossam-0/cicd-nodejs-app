const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config');

const startServer = async () => {
  await connectDB();

  app.listen(config.port, () => {
    console.log(`
    ╔══════════════════════════════════════╗
    ║   TaskFlow API Running!              ║
    ║   Port: ${config.port}                        ║
    ║   Env:  ${config.nodeEnv}              ║
    ║   Metrics: /metrics                  ║
    ║   Health:  /health/live              ║
    ╚══════════════════════════════════════╝
    `);
  });
};

startServer();