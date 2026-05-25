const { Order, OrderItem, Menu } = require('../models');

class OrderService {
  async findByCustomerId(customerId) {
    return Order.findAll({
      where: { customerId },
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Menu, as: 'menu' }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async findById(id) {
    return Order.findByPk(id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Menu, as: 'menu' }]
        }
      ]
    });
  }

  async create({ customerId, totalAmount, items }) {
    const order = await Order.create({
      customerId,
      totalAmount,
      status: 'pending'
    });

    for (const item of items) {
      await OrderItem.create({
        orderId: order.id,
        menuId: item.menuId,
        quantity: item.quantity,
        priceAtOrder: item.priceAtOrder
      });
    }

    return order;
  }

  async updateStatus(id, status) {
    const order = await this.findById(id);
    if (!order) return null;
    return order.update({ status });
  }

  async cancel(id) {
    return this.updateStatus(id, 'cancelled');
  }
}

module.exports = new OrderService();