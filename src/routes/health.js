const express = require('express');
const { pool } = require('../db');
const { getRedisClient } = require('../cache');

const router = express.Router();

/**
 * GET /health
 * Vérifie la connexion à PostgreSQL et Redis.
 */
router.get('/health', async (_req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };

  // Test connexion PostgreSQL
  try {
    await pool.query('SELECT 1');
    health.database = 'connected';
  } catch (e) {
    health.status = 'unhealthy';
    health.database = 'disconnected';
  }

  // Test connexion Redis
  try {
    const redis = await getRedisClient();
    await redis.ping();
    health.cache = 'connected';
  } catch (e) {
    health.status = 'unhealthy';
    health.cache = 'disconnected';
  }

  const code = health.status === 'healthy' ? 200 : 503;
  res.status(code).json(health);
});

module.exports = router;
