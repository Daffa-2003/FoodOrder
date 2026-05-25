const sequelize = require('../config/database');
const Customer = require('./Customer');
const Menu = require('./Menu');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Transaction = require('./Transaction');

Customer.hasMany(Order, { foreignKey: 'customerId', as: 'orders' });
Order.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

Menu.hasMany(OrderItem, { foreignKey: 'menuId', as: 'orderItems' });
OrderItem.belongsTo(Menu, { foreignKey: 'menuId', as: 'menu' });

Customer.hasMany(Transaction, { foreignKey: 'customerId', as: 'transactions' });
Transaction.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

module.exports = {
  sequelize,
  Customer,
  Menu,
  Order,
  OrderItem,
  Transaction
};