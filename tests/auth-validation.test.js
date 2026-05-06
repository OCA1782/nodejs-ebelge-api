const request = require('supertest');
const { createApp } = require('../src/app');

function fakePool() {
  return {
    connect: jest.fn(),
    query: jest.fn()
  };
}

describe('auth and validation', () => {
  test('protected endpoints require x-api-key', async () => {
    const app = createApp(fakePool());
    const res = await request(app).get('/api/v1/types');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('UNAUTHORIZED');
  });

  test('invalid document request returns validation error', async () => {
    const app = createApp(fakePool());
    const res = await request(app)
      .post('/api/v1/documents')
      .set('x-api-key', 'dev-secret-api-key')
      .send({ type: 'E_FATURA' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });
});
