const db = require('../config/database');

const NotificationService = {
  async listByUser(userId) {
    const [rows] = await db.query(
      'SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC',
      [userId]
    );
    return rows;
  },

  async create(userId, type, message) {
    const [result] = await db.query(
      'INSERT INTO notifications (userId, type, message, createdAt) VALUES (?, ?, ?, NOW())',
      [userId, type, message]
    );
    return { id: result.insertId, userId, type, message };
  }
};

module.exports = NotificationService;
