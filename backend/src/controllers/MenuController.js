const MenuService = require('../services/MenuService');

class MenuController {
  async getAll(req, res) {
    try {
      const { category } = req.query;
      const menus = await MenuService.findAll(category);
      res.json({ menus });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req, res) {
    try {
      const menu = await MenuService.findById(req.params.id);
      if (!menu) {
        return res.status(404).json({ error: 'Menu tidak ditemukan' });
      }
      res.json({ menu });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async create(req, res) {
    try {
      const menu = await MenuService.create(req.body);
      res.status(201).json({ message: 'Menu berhasil ditambahkan', menu });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async update(req, res) {
    try {
      const menu = await MenuService.update(req.params.id, req.body);
      if (!menu) {
        return res.status(404).json({ error: 'Menu tidak ditemukan' });
      }
      res.json({ message: 'Menu berhasil diupdate', menu });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const deleted = await MenuService.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Menu tidak ditemukan' });
      }
      res.json({ message: 'Menu berhasil dihapus' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new MenuController();