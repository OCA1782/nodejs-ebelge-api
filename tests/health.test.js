const request = require('supertest');
const { createApp } = require('../src/app');

describe('health', () => {
  test('GET /health returns OK', async () => {
    const app = createApp({});
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});
