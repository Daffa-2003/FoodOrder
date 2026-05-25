const sequelize = require('../config/database');

class Database {
  constructor() {
    if (Database.instance) {
      return Database.instance;
    }
    this.connection = null;
    Database.instance = this;
  }

  getConnection() {
    if (!this.connection) {
      this.connection = sequelize;
    }
    return this.connection;
  }

  async authenticate() {
    return this.getConnection().authenticate();
  }
}

module.exports = new Database();