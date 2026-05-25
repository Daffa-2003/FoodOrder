const request = require('supertest');
const jwt = require('jsonwebtoken');

describe('Order API Integration Tests', () => {
  let customerToken;
  const customerId = 1;

  beforeAll(() => {
    process.env.JWT_SECRET = 'testsecret';
    customerToken = jwt.sign(
      { id: customerId, email: 'customer@test.com', role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
  });

  describe('POST /api/orders', () => {
    it('should reject order without token', async () => {
      const response = await request(require('../../src/app'))
        .post('/api/orders')
        .send({
          items: [{ menuId: 1, quantity: 2 }]
        });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Token tidak ditemukan');
    });

    it('should reject order with invalid items - empty array', async () => {
      const response = await request(require('../../src/app'))
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: []
        });

      expect(response.status).toBe(400);
    });

    it('should reject order with missing quantity', async () => {
      const response = await request(require('../../src/app'))
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ menuId: 1 }]
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/orders', () => {
    it('should reject request without token', async () => {
      const response = await request(require('../../src/app'))
        .get('/api/orders');

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Token tidak ditemukan');
    });
  });

  describe('PATCH /api/orders/:id/cancel', () => {
    it('should reject cancel without token', async () => {
      const response = await request(require('../../src/app'))
        .patch('/api/orders/1/cancel');

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Token tidak ditemukan');
    });
  });

  describe('GET /api/balance', () => {
    it('should reject without token', async () => {
      const response = await request(require('../../src/app'))
        .get('/api/balance');

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Token tidak ditemukan');
    });
  });

  describe('GET /api/profile', () => {
    it('should reject without token', async () => {
      const response = await request(require('../../src/app'))
        .get('/api/profile');

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Token tidak ditemukan');
    });
  });
});