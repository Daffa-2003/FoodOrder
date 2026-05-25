const { Menu } = require('../models');

class MenuService {
  async findAll(category) {
    const where = category ? { category } : {};
    return Menu.findAll({ where, order: [['createdAt', 'DESC']] });
  }

  async findById(id) {
    return Menu.findByPk(id);
  }

  async create({ name, price, stock, category }) {
    return Menu.create({ name, price, stock, category });
  }

  async update(id, { name, price, stock, category }) {
    const menu = await this.findById(id);
    if (!menu) return null;
    return menu.update({ name, price, stock, category });
  }

  async delete(id) {
    const menu = await this.findById(id);
    if (!menu) return false;
    await menu.destroy();
    return true;
  }

  async decreaseStock(id, quantity) {
    const menu = await this.findById(id);
    if (!menu) return false;
    await menu.decrement('stock', { by: quantity });
    return true;
  }

  async checkStock(id, quantity) {
    const menu = await this.findById(id);
    if (!menu) return false;
    return menu.stock >= quantity;
  }
}

module.exports = new MenuService();