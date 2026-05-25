const CustomerService = require('../../../src/services/CustomerService');
const { Customer } = require('../../../src/models');
const bcrypt = require('bcrypt');

jest.mock('../../../src/models');
jest.mock('bcrypt');

describe('CustomerService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return customer when found', async () => {
      const mockCustomer = { id: 1, name: 'Test', email: 'test@test.com' };
      Customer.findByPk.mockResolvedValue(mockCustomer);
      const result = await CustomerService.findById(1);
      expect(result).toEqual(mockCustomer);
      expect(Customer.findByPk).toHaveBeenCalledWith(1);
    });

    it('should return null when customer not found', async () => {
      Customer.findByPk.mockResolvedValue(null);
      const result = await CustomerService.findById(999);
      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should return customer when found', async () => {
      const mockCustomer = { id: 1, name: 'Test', email: 'test@test.com' };
      Customer.findOne.mockResolvedValue(mockCustomer);
      const result = await CustomerService.findByEmail('test@test.com');
      expect(result).toEqual(mockCustomer);
      expect(Customer.findOne).toHaveBeenCalledWith({ where: { email: 'test@test.com' } });
    });
  });

  describe('create', () => {
    it('should create customer with hashed password', async () => {
      const mockCustomer = { id: 1, name: 'Test', email: 'test@test.com' };
      bcrypt.hash.mockResolvedValue('hashedpassword');
      Customer.create.mockResolvedValue(mockCustomer);
      const result = await CustomerService.create({
        name: 'Test',
        email: 'test@test.com',
        password: 'plainpassword',
        address: 'Jakarta'
      });
      expect(bcrypt.hash).toHaveBeenCalledWith('plainpassword', 10);
      expect(Customer.create).toHaveBeenCalledWith({
        name: 'Test',
        email: 'test@test.com',
        password: 'hashedpassword',
        address: 'Jakarta'
      });
      expect(result).toEqual(mockCustomer);
    });
  });

  describe('verifyPassword', () => {
    it('should return true for valid password', async () => {
      bcrypt.compare.mockResolvedValue(true);
      const result = await CustomerService.verifyPassword('plain', 'hashed');
      expect(result).toBe(true);
    });

    it('should return false for invalid password', async () => {
      bcrypt.compare.mockResolvedValue(false);
      const result = await CustomerService.verifyPassword('wrong', 'hashed');
      expect(result).toBe(false);
    });
  });
});