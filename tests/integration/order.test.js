const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../backend/src/app');

jest.mock('../../src/models');
jest.mock('../../src/utils/Database');
jest.mock('../../src/utils/ServiceManager');

const { Customer, Menu, Order, OrderItem, Transaction } = require('../../backend/src/models');
const ServiceManager = require('../../backend/src/utils/ServiceManager');

describe('Order Integration Tests', () => {
  let customerToken;
  let adminToken;
  const customerId = 1;
  const adminId = 2;

  beforeAll(() => {
    customerToken = jwt.sign(
      { id: customerId, email: 'customer@test.com', role: 'customer' },
      process.env.JWT_SECRET || 'testsecret',
      { expiresIn: '1h' }
    );
    adminToken = jwt.sign(
      { id: adminId, email: 'admin@test.com', role: 'admin' },
      process.env.JWT_SECRET || 'testsecret',
      { expiresIn: '1h' }
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/orders', () => {
    it('should place order successfully', async () => {
      const mockMenu = { id: 1, name: 'Nasi Goreng', price: 25000, stock: 10 };
      const mockOrder = { id: 1, customerId, totalAmount: 50000, status: 'pending' };

      Menu.findByPk = jest.fn().mockResolvedValue(mockMenu);
      Customer.findByPk = jest.fn().mockResolvedValue({
        id: customerId,
        balance: 100000,
        decrement: jest.fn(),
        increment: jest.fn()
      });
      Order.create = jest.fn().mockResolvedValue(mockOrder);
      OrderItem.create = jest.fn().mockResolvedValue({});
      Transaction.create = jest.fn().mockResolvedValue({});

      const mockMenuService = {
        findById: jest.fn().mockResolvedValue(mockMenu),
        decreaseStock: jest.fn().mockResolvedValue(true)
      };
      const mockBalanceService = {
        getBalance: jest.fn().mockResolvedValue(100000),
        deduct: jest.fn().mockResolvedValue(50000)
      };
      const mockOrderService = {
        create: jest.fn().mockResolvedValue(mockOrder)
      };
      ServiceManager.getMenuService = jest.fn().mockReturnValue(mockMenuService);
      ServiceManager.getBalanceService = jest.fn().mockReturnValue(mockBalanceService);
      ServiceManager.getOrderService = jest.fn().mockReturnValue(mockOrderService);

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ menuId: 1, quantity: 2 }]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should reject order without token', async () => {
      const response = await request(app)
        .post('/api/orders')
        .send({
          items: [{ menuId: 1, quantity: 2 }]
        });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Token tidak ditemukan');
    });

    it('should reject order with invalid items', async () => {
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: []
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/orders', () => {
    it('should get customer orders', async () => {
      const mockOrders = [
        {
          id: 1,
          customerId,
          totalAmount: 50000,
          status: 'pending',
          items: [{ id: 1, quantity: 2, priceAtOrder: 25000 }]
        }
      ];

      const mockOrderService = {
        findByCustomerId: jest.fn().mockResolvedValue(mockOrders)
      };
      ServiceManager.getOrderService = jest.fn().mockReturnValue(mockOrderService);

      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.orders).toEqual(mockOrders);
    });
  });

  describe('PATCH /api/orders/:id/cancel', () => {
    it('should cancel order successfully', async () => {
      const mockOrder = {
        id: 1,
        customerId,
        totalAmount: 50000,
        status: 'pending'
      };

      const mockOrderService = {
        findById: jest.fn().mockResolvedValue(mockOrder),
        cancel: jest.fn().mockResolvedValue(true)
      };
      const mockBalanceService = {
        refund: jest.fn().mockResolvedValue(100000)
      };
      ServiceManager.getOrderService = jest.fn().mockReturnValue(mockOrderService);
      ServiceManager.getBalanceService = jest.fn().mockReturnValue(mockBalanceService);

      const response = await request(app)
        .patch('/api/orders/1/cancel')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should reject cancel for non-pending order', async () => {
      const mockOrder = {
        id: 1,
        customerId,
        status: 'confirmed'
      };

      const mockOrderService = {
        findById: jest.fn().mockResolvedValue(mockOrder)
      };
      ServiceManager.getOrderService = jest.fn().mockReturnValue(mockOrderService);

      const response = await request(app)
        .patch('/api/orders/1/cancel')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(400);
    });
  });
});