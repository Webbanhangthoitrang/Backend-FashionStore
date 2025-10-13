const db = require('../config/database');

const UserService = {
  async findById(userId) {
    const [rows] = await db.query(
      'SELECT id, name, email, roleId FROM users WHERE id = ? LIMIT 1',
      [userId]
    );
    return rows[0] || null;
  },

  async findAll() {
    const [rows] = await db.query('SELECT id, name, email, roleId FROM users ORDER BY id ASC');
    return rows;
  }
};

module.exports = UserService;
