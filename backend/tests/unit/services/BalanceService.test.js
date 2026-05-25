const BalanceService = require('../../../src/services/BalanceService');
const { Customer, Transaction } = require('../../../src/models');
const Database = require('../../../src/utils/Database');

jest.mock('../../../src/models');
jest.mock('../../../src/utils/Database');

describe('BalanceService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getBalance', () => {
    it('should return balance when customer found', async () => {
      const mockCustomer = { id: 1, balance: 100000 };
      Customer.findByPk.mockResolvedValue(mockCustomer);
      const result = await BalanceService.getBalance(1);
      expect(result).toBe(100000);
    });

    it('should return null when customer not found', async () => {
      Customer.findByPk.mockResolvedValue(null);
      const result = await BalanceService.getBalance(999);
      expect(result).toBeNull();
    });
  });

  describe('topUp', () => {
    it('should top up balance successfully', async () => {
      const mockCustomer = {
        id: 1,
        balance: 50000,
        increment: jest.fn(),
        reload: jest.fn()
      };
      const mockTransaction = { id: 1, type: 'topup', amount: 50000 };
      Customer.findByPk.mockResolvedValue(mockCustomer);
      Transaction.create.mockResolvedValue(mockTransaction);
      Database.getConnection.mockReturnValue({ transaction: jest.fn().mockResolvedValue({ commit: jest.fn(), rollback: jest.fn() }) });

      const result = await BalanceService.topUp(1, 50000, 'Top up');
      expect(mockCustomer.increment).toHaveBeenCalledWith('balance', { by: 50000, transaction: expect.any(Object) });
    });

    it('should return null when customer not found', async () => {
      Customer.findByPk.mockResolvedValue(null);
      const result = await BalanceService.topUp(999, 50000);
      expect(result).toBeNull();
    });
  });

  describe('deduct', () => {
    it('should deduct balance successfully', async () => {
      const mockCustomer = {
        id: 1,
        balance: 100000,
        decrement: jest.fn()
      };
      Customer.findByPk.mockResolvedValue(mockCustomer);
      Database.getConnection.mockReturnValue({ transaction: jest.fn().mockResolvedValue({ commit: jest.fn(), rollback: jest.fn() }) });

      const result = await BalanceService.deduct(1, 30000, 'Order');
      expect(mockCustomer.decrement).toHaveBeenCalledWith('balance', { by: 30000, transaction: expect.any(Object) });
    });
  });

  describe('refund', () => {
    it('should refund balance successfully', async () => {
      const mockCustomer = {
        id: 1,
        balance: 50000,
        increment: jest.fn()
      };
      Customer.findByPk.mockResolvedValue(mockCustomer);
      Database.getConnection.mockReturnValue({ transaction: jest.fn().mockResolvedValue({ commit: jest.fn(), rollback: jest.fn() }) });

      const result = await BalanceService.refund(1, 50000, 'Refund');
      expect(mockCustomer.increment).toHaveBeenCalledWith('balance', { by: 50000, transaction: expect.any(Object) });
    });
  });
});