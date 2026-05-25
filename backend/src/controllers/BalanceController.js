const BalanceService = require('../services/BalanceService');

class BalanceController {
  async getBalance(req, res) {
    try {
      const balance = await BalanceService.getBalance(req.user.id);
      res.json({ balance });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async topUp(req, res) {
    try {
      const { amount } = req.body;
      const newBalance = await BalanceService.topUp(
        req.user.id,
        amount,
        'Top up balance'
      );
      if (newBalance === null) {
        return res.status(404).json({ error: 'Customer tidak ditemukan' });
      }
      res.json({ message: 'Top up berhasil', balance: newBalance });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new BalanceController();