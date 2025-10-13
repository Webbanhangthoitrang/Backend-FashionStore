const db = require('../config/database');

const CategoryService = {
  async findAll() {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY createdAt DESC');
    return rows;
  },

  async findById(id) {
    const [rows] = await db.query('SELECT * FROM categories WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },

  async create(name, parentId = null) {
    const [result] = await db.query(
      'INSERT INTO categories (name, parentId, createdAt) VALUES (?, ?, NOW())',
      [name, parentId]
    );
    return this.findById(result.insertId);
  },

  async update(id, name, parentId) {
    await db.query(
      'UPDATE categories SET name = ?, parentId = ?, updatedAt = NOW() WHERE id = ?',
      [name, parentId, id]
    );
    return this.findById(id);
  },

  async remove(id) {
    await db.query('DELETE FROM categories WHERE id = ?', [id]);
  }
};

module.exports = CategoryService;
