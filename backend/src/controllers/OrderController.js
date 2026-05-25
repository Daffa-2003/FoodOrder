const OrderFacade = require('../facades/OrderFacade');
const ServiceManager = require('../utils/ServiceManager');

class OrderController {
  async placeOrder(req, res) {
    try {
      const { items } = req.body;
      const result = await OrderFacade.placeOrder({
        customerId: req.user.id,
        items
      });
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async getMyOrders(req, res) {
    try {
      const orderService = ServiceManager.getOrderService();
      const orders = await orderService.findByCustomerId(req.user.id);
      res.json({ orders });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOrderById(req, res) {
    try {
      const orderService = ServiceManager.getOrderService();
      const order = await orderService.findById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order tidak ditemukan' });
      }
      if (order.customerId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized' });
      }
      res.json({ order });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async cancelOrder(req, res) {
    try {
      const result = await OrderFacade.cancelOrder(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new OrderController();