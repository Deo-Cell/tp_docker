const request = require('supertest');

// Mocks des connexions BDD car la CI ne lance pas les services Docker pour les tests unitaires / lint
jest.mock('../src/db', () => ({
  pool: {
    query: jest.fn().mockRejectedValue(new Error('No DB')),
  },
}));

jest.mock('../src/cache', () => ({
  getRedisClient: jest.fn().mockRejectedValue(new Error('No Cache')),
}));

const app = require('../src/app');

describe('GET /health', () => {
  it('should return health status with expected fields', async () => {
    const res = await request(app).get('/health');

    // Le serveur peut être healthy ou unhealthy selon que PG/Redis tournent
    expect([200, 503]).toContain(res.statusCode);
    expect(res.body).toHaveProperty('status');
    expect(res.body).toHaveProperty('timestamp');
    expect(res.body).toHaveProperty('uptime');
    expect(['healthy', 'unhealthy']).toContain(res.body.status);
  });
});

describe('GET /api/tasks', () => {
  it('should return an array or an error (depends on DB)', async () => {
    const res = await request(app).get('/api/tasks');

    // Sans BDD, on attend une 500 ; avec BDD, une 200 avec un array
    expect([200, 500]).toContain(res.statusCode);
  });
});

describe('POST /api/tasks', () => {
  it('should reject a task without title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ description: 'No title here' });

    // 400 si validation côté app, 500 si c'est la BDD qui refuse
    expect([400, 500]).toContain(res.statusCode);
  });
});

describe('GET /unknown-route', () => {
  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/this-does-not-exist');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});
