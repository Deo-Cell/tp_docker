require('dotenv').config();

const app = require('./app');
const { initDB } = require('./db');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    // Initialiser la base de données (création des tables)
    await initDB();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 API running on http://localhost:${PORT}`);
      console.log(`📋 Health check: http://localhost:${PORT}/health`);
      console.log(`📝 Tasks API:    http://localhost:${PORT}/api/tasks`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

start();
