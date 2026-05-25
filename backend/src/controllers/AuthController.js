const jwt = require('jsonwebtoken');
const CustomerService = require('../services/CustomerService');

class AuthController {
  async register(req, res) {
    try {
      const { name, email, password, address } = req.body;
      const existingCustomer = await CustomerService.findByEmail(email);
      if (existingCustomer) {
        return res.status(400).json({ error: 'Email sudah digunakan' });
      }
      const customer = await CustomerService.create({ name, email, password, address });
      res.status(201).json({
        message: 'Registrasi berhasil',
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const customer = await CustomerService.findByEmail(email);
      if (!customer) {
        return res.status(401).json({ error: 'Email atau password salah' });
      }
      const isValid = await CustomerService.verifyPassword(password, customer.password);
      if (!isValid) {
        return res.status(401).json({ error: 'Email atau password salah' });
      }
      const token = jwt.sign(
        { id: customer.id, email: customer.email, role: customer.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );
      res.json({
        message: 'Login berhasil',
        token,
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          role: customer.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new AuthController();