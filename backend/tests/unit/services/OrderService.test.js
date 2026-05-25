const OrderService = require('../../../src/services/OrderService');
const { Order, OrderItem, Menu } = require('../../../src/models');

jest.mock('../../../src/models');

describe('OrderService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findByCustomerId', () => {
    it('should return orders for customer', async () => {
      const mockOrders = [
        {
          id: 1,
          customerId: 1,
          totalAmount: 50000,
          status: 'pending',
          items: [{ id: 1, menuId: 1, quantity: 2, priceAtOrder: 25000 }]
        }
      ];
      Order.findAll.mockResolvedValue(mockOrders);
      const result = await OrderService.findByCustomerId(1);
      expect(result).toEqual(mockOrders);
      expect(Order.findAll).toHaveBeenCalledWith({
        where: { customerId: 1 },
        include: expect.arrayContaining([
          expect.objectContaining({
            model: OrderItem,
            as: 'items'
          })
        ]),
        order: [['createdAt', 'DESC']]
      });
    });
  });

  describe('create', () => {
    it('should create order with items', async () => {
      const mockOrder = {
        id: 1,
        customerId: 1,
        totalAmount: 50000,
        status: 'pending',
        update: jest.fn()
      };
      Order.create.mockResolvedValue(mockOrder);
      OrderItem.create.mockResolvedValue({ id: 1 });

      const items = [{ menuId: 1, quantity: 2, priceAtOrder: 25000 }];
      const result = await OrderService.create({
        customerId: 1,
        totalAmount: 50000,
        items
      });

      expect(Order.create).toHaveBeenCalledWith({
        customerId: 1,
        totalAmount: 50000,
        status: 'pending'
      });
      expect(OrderItem.create).toHaveBeenCalledWith({
        orderId: 1,
        menuId: 1,
        quantity: 2,
        priceAtOrder: 25000
      });
      expect(result.id).toBe(1);
    });
  });

  describe('cancel', () => {
    it('should cancel order successfully', async () => {
      const mockOrder = { id: 1, status: 'pending', update: jest.fn() };
      Order.findByPk.mockResolvedValue(mockOrder);
      await OrderService.cancel(1);
      expect(mockOrder.update).toHaveBeenCalledWith({ status: 'cancelled' });
    });
  });
});