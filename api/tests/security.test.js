const request = require('supertest');
const app = require('../src/index');

describe('Security middleware', () => {
  it('sets security headers', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('rate limits repeated login attempts', async () => {
    // An empty body fails validation (400) without touching the database,
    // but still counts toward the limit.
    let res;
    for (let i = 0; i < 21; i++) {
      res = await request(app).post('/api/auth/login').send({});
    }
    expect(res.status).toBe(429);
    expect(res.body.success).toBe(false);
  });
});
