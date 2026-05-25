const CustomerService = require('../services/CustomerService');

class ProfileController {
  async getProfile(req, res) {
    try {
      const customer = await CustomerService.findById(req.user.id);
      if (!customer) {
        return res.status(404).json({ error: 'Customer tidak ditemukan' });
      }
      res.json({
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          address: customer.address,
          balance: customer.balance,
          role: customer.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateProfile(req, res) {
    try {
      const { name, email, address } = req.body;
      const customer = await CustomerService.update(req.user.id, { name, email, address });
      if (!customer) {
        return res.status(404).json({ error: 'Customer tidak ditemukan' });
      }
      res.json({ message: 'Profile berhasil diupdate', customer });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new ProfileController();