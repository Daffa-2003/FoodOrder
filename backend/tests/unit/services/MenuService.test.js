const MenuService = require('../../../src/services/MenuService');
const { Menu } = require('../../../src/models');

jest.mock('../../../src/models');

describe('MenuService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return all menus without filter', async () => {
      const mockMenus = [
        { id: 1, name: 'Menu 1', price: 10000, stock: 10, category: 'food' },
        { id: 2, name: 'Menu 2', price: 15000, stock: 5, category: 'drink' }
      ];
      Menu.findAll.mockResolvedValue(mockMenus);
      const result = await MenuService.findAll();
      expect(result).toEqual(mockMenus);
      expect(Menu.findAll).toHaveBeenCalledWith({ where: {}, order: [['createdAt', 'DESC']] });
    });

    it('should return menus filtered by category', async () => {
      const mockMenus = [{ id: 1, name: 'Menu 1', category: 'food' }];
      Menu.findAll.mockResolvedValue(mockMenus);
      const result = await MenuService.findAll('food');
      expect(result).toEqual(mockMenus);
      expect(Menu.findAll).toHaveBeenCalledWith({
        where: { category: 'food' },
        order: [['createdAt', 'DESC']]
      });
    });
  });

  describe('findById', () => {
    it('should return menu when found', async () => {
      const mockMenu = { id: 1, name: 'Nasi Goreng', price: 25000, stock: 10 };
      Menu.findByPk.mockResolvedValue(mockMenu);
      const result = await MenuService.findById(1);
      expect(result).toEqual(mockMenu);
    });
  });

  describe('create', () => {
    it('should create new menu', async () => {
      const mockMenu = { id: 1, name: 'Nasi Goreng', price: 25000, stock: 10, category: 'food' };
      Menu.create.mockResolvedValue(mockMenu);
      const result = await MenuService.create({
        name: 'Nasi Goreng',
        price: 25000,
        stock: 10,
        category: 'food'
      });
      expect(result).toEqual(mockMenu);
    });
  });

  describe('decreaseStock', () => {
    it('should decrease stock successfully', async () => {
      const mockMenu = { id: 1, stock: 10, decrement: jest.fn() };
      Menu.findByPk.mockResolvedValue(mockMenu);
      const result = await MenuService.decreaseStock(1, 2);
      expect(mockMenu.decrement).toHaveBeenCalledWith('stock', { by: 2 });
      expect(result).toBe(true);
    });

    it('should return false when menu not found', async () => {
      Menu.findByPk.mockResolvedValue(null);
      const result = await MenuService.decreaseStock(999, 2);
      expect(result).toBe(false);
    });
  });

  describe('checkStock', () => {
    it('should return true when stock is sufficient', async () => {
      const mockMenu = { id: 1, stock: 10 };
      Menu.findByPk.mockResolvedValue(mockMenu);
      const result = await MenuService.checkStock(1, 5);
      expect(result).toBe(true);
    });

    it('should return false when stock is insufficient', async () => {
      const mockMenu = { id: 1, stock: 3 };
      Menu.findByPk.mockResolvedValue(mockMenu);
      const result = await MenuService.checkStock(1, 5);
      expect(result).toBe(false);
    });
  });
});