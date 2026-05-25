const ServiceManager = require('../utils/ServiceManager');
const Database = require('../utils/Database');

class OrderFacade {
  async placeOrder({ customerId, items }) {
    const menuService = ServiceManager.getMenuService();
    const balanceService = ServiceManager.getBalanceService();
    const orderService = ServiceManager.getOrderService();
    const sequelize = Database.getConnection();

    const t = await sequelize.transaction();

    try {
      for (const item of items) {
        const menu = await menuService.findById(item.menuId);
        if (!menu) {
          throw new Error('Menu tidak ditemukan');
        }
        if (menu.stock < item.quantity) {
          throw new Error('Stok tidak mencukupi');
        }
        item.priceAtOrder = menu.price;
      }

      const totalAmount = items.reduce(
        (sum, item) => sum + parseFloat(item.priceAtOrder) * item.quantity,
        0
      );

      const balance = await balanceService.getBalance(customerId);
      if (balance < totalAmount) {
        throw new Error('Saldo tidak mencukupi');
      }

      await balanceService.deduct(customerId, totalAmount, 'Order payment');

      for (const item of items) {
        await menuService.decreaseStock(item.menuId, item.quantity);
      }

      const order = await orderService.create({ customerId, totalAmount, items });

      await t.commit();

      return {
        success: true,
        order
      };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  async cancelOrder(orderId, customerId) {
    const orderService = ServiceManager.getOrderService();
    const balanceService = ServiceManager.getBalanceService();

    const order = await orderService.findById(orderId);
    if (!order) {
      throw new Error('Order tidak ditemukan');
    }
    if (order.customerId !== customerId) {
      throw new Error('Unauthorized');
    }
    if (order.status !== 'pending') {
      throw new Error('Hanya order dengan status pending yang dapat dibatalkan');
    }

    await balanceService.refund(customerId, order.totalAmount, 'Order refund');
    await orderService.cancel(orderId);

    return { success: true, message: 'Order berhasil dibatalkan' };
  }
}

module.exports = new OrderFacade();