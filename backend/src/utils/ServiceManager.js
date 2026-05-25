const CustomerService = require('../services/CustomerService');
const MenuService = require('../services/MenuService');
const OrderService = require('../services/OrderService');
const BalanceService = require('../services/BalanceService');

class ServiceManager {
  constructor() {
    if (ServiceManager.instance) {
      return ServiceManager.instance;
    }
    this.customerService = CustomerService;
    this.menuService = MenuService;
    this.orderService = OrderService;
    this.balanceService = BalanceService;
    ServiceManager.instance = this;
  }

  getCustomerService() {
    return this.customerService;
  }

  getMenuService() {
    return this.menuService;
  }

  getOrderService() {
    return this.orderService;
  }

  getBalanceService() {
    return this.balanceService;
  }
}

module.exports = new ServiceManager();