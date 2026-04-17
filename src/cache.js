const redis = require('redis');

let client;

/**
 * Retourne le client Redis (singleton).
 * Crée et connecte le client au premier appel.
 */
async function getRedisClient() {
  if (!client) {
    client = redis.createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    });

    client.on('error', (err) => {
      console.error('❌ Redis error:', err.message);
    });

    await client.connect();
    console.log('✅ Redis connected');
  }
  return client;
}

module.exports = { getRedisClient };
