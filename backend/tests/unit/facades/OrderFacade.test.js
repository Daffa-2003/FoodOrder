const OrderFacade = require('../../../src/facades/OrderFacade');
const ServiceManager = require('../../../src/utils/ServiceManager');
const Database = require('../../../src/utils/Database');

jest.mock('../../../src/utils/ServiceManager');
jest.mock('../../../src/utils/Database');

describe('OrderFacade', () => {
  const mockMenuService = {
    findById: jest.fn(),
    decreaseStock: jest.fn()
  };

  const mockBalanceService = {
    getBalance: jest.fn(),
    deduct: jest.fn()
  };

  const mockOrderService = {
    create: jest.fn(),
    findById: jest.fn(),
    cancel: jest.fn()
  };

  const mockTransaction = {
    commit: jest.fn(),
    rollback: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
    ServiceManager.getMenuService = jest.fn().mockReturnValue(mockMenuService);
    ServiceManager.getBalanceService = jest.fn().mockReturnValue(mockBalanceService);
    ServiceManager.getOrderService = jest.fn().mockReturnValue(mockOrderService);
    Database.getConnection = jest.fn().mockReturnValue({ transaction: jest.fn().mockResolvedValue(mockTransaction) });
  });

  describe('placeOrder', () => {
    it('should place order successfully', async () => {
      const mockMenu = { id: 1, name: 'Nasi Goreng', price: 25000, stock: 10 };
      const mockOrder = { id: 1, customerId: 1, totalAmount: 50000, status: 'pending' };

      mockMenuService.findById.mockResolvedValue(mockMenu);
      mockBalanceService.getBalance.mockResolvedValue(100000);
      mockBalanceService.deduct.mockResolvedValue(50000);
      mockMenuService.decreaseStock.mockResolvedValue(true);
      mockOrderService.create.mockResolvedValue(mockOrder);

      const result = await OrderFacade.placeOrder({
        customerId: 1,
        items: [{ menuId: 1, quantity: 2 }]
      });

      expect(result.success).toBe(true);
      expect(result.order).toEqual(mockOrder);
      expect(mockBalanceService.deduct).toHaveBeenCalledWith(1, 50000, 'Order payment');
    });

    it('should throw error when menu not found', async () => {
      mockMenuService.findById.mockResolvedValue(null);

      await expect(OrderFacade.placeOrder({
        customerId: 1,
        items: [{ menuId: 999, quantity: 1 }]
      })).rejects.toThrow('Menu tidak ditemukan');
    });

    it('should throw error when stock is insufficient', async () => {
      mockMenuService.findById.mockResolvedValue({ id: 1, stock: 1 });

      await expect(OrderFacade.placeOrder({
        customerId: 1,
        items: [{ menuId: 1, quantity: 5 }]
      })).rejects.toThrow('Stok tidak mencukupi');
    });

    it('should throw error when balance is insufficient', async () => {
      mockMenuService.findById.mockResolvedValue({ id: 1, price: 25000, stock: 10 });
      mockBalanceService.getBalance.mockResolvedValue(10000);

      await expect(OrderFacade.placeOrder({
        customerId: 1,
        items: [{ menuId: 1, quantity: 1 }]
      })).rejects.toThrow('Saldo tidak mencukupi');
    });
  });

  describe('cancelOrder', () => {
    it('should cancel order successfully', async () => {
      const mockOrder = {
        id: 1,
        customerId: 1,
        status: 'pending',
        totalAmount: 50000
      };

      mockOrderService.findById.mockResolvedValue(mockOrder);
      mockBalanceService.refund = jest.fn().mockResolvedValue(100000);
      mockOrderService.cancel.mockResolvedValue(true);

      const result = await OrderFacade.cancelOrder(1, 1);

      expect(result.success).toBe(true);
      expect(mockBalanceService.refund).toHaveBeenCalledWith(1, 50000, 'Order refund');
    });

    it('should throw error when order not found', async () => {
      mockOrderService.findById.mockResolvedValue(null);

      await expect(OrderFacade.cancelOrder(999, 1)).rejects.toThrow('Order tidak ditemukan');
    });

    it('should throw error when unauthorized', async () => {
      mockOrderService.findById.mockResolvedValue({ id: 1, customerId: 2, status: 'pending' });

      await expect(OrderFacade.cancelOrder(1, 1)).rejects.toThrow('Unauthorized');
    });

    it('should throw error when order is not pending', async () => {
      mockOrderService.findById.mockResolvedValue({ id: 1, customerId: 1, status: 'confirmed' });

      await expect(OrderFacade.cancelOrder(1, 1)).rejects.toThrow('Hanya order dengan status pending yang dapat dibatalkan');
    });
  });
});