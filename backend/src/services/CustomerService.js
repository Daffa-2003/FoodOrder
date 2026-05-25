const bcrypt = require('bcrypt');
const { Customer } = require('../models');
const ServiceManager = require('../utils/ServiceManager');

class CustomerService {
  async findById(id) {
    return Customer.findByPk(id);
  }

  async findByEmail(email) {
    return Customer.findOne({ where: { email } });
  }

  async create({ name, email, password, address }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    return Customer.create({
      name,
      email,
      password: hashedPassword,
      address
    });
  }

  async update(id, { name, email, address }) {
    const customer = await this.findById(id);
    if (!customer) return null;
    return customer.update({ name, email, address });
  }

  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = new CustomerService();