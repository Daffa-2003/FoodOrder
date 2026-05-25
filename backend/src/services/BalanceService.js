const { Customer, Transaction } = require('../models');
const Database = require('../utils/Database');

class BalanceService {
  async getBalance(customerId) {
    const customer = await Customer.findByPk(customerId);
    return customer ? customer.balance : null;
  }

  async topUp(customerId, amount, description = 'Top up balance') {
    const customer = await Customer.findByPk(customerId);
    if (!customer) return null;

    const t = await Database.getConnection().transaction();
    try {
      await customer.increment('balance', { by: amount, transaction: t });
      await Transaction.create({
        customerId,
        type: 'topup',
        amount,
        description
      }, { transaction: t });
      await t.commit();
      return this.getBalance(customerId);
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  async deduct(customerId, amount, description = 'Order payment') {
    const customer = await Customer.findByPk(customerId);
    if (!customer) return null;

    const t = await Database.getConnection().transaction();
    try {
      await customer.decrement('balance', { by: amount, transaction: t });
      await Transaction.create({
        customerId,
        type: 'order',
        amount,
        description
      }, { transaction: t });
      await t.commit();
      return this.getBalance(customerId);
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  async refund(customerId, amount, description = 'Order refund') {
    const customer = await Customer.findByPk(customerId);
    if (!customer) return null;

    const t = await Database.getConnection().transaction();
    try {
      await customer.increment('balance', { by: amount, transaction: t });
      await Transaction.create({
        customerId,
        type: 'refund',
        amount,
        description
      }, { transaction: t });
      await t.commit();
      return this.getBalance(customerId);
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

module.exports = new BalanceService();