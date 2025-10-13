const db = require('../config/database');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');
const { getPublicIdFromUrl } = require('../utils/cloudUtils');

const ProductService = {
  async list(page = 1, limit = 12) {
    const offset = (page - 1) * limit;
    const [rows] = await db.query(
      'SELECT SQL_CALC_FOUND_ROWS * FROM products ORDER BY createdAt DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    const [[{ total }]] = await db.query('SELECT FOUND_ROWS() as total');
    return { items: rows, total, page, limit };
  },

  async get(id) {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },

  async create({ name, price, description, imageFile }) {
    let imageUrl = null;
    if (imageFile) {
      const uploadResult = await cloudinary.uploader.upload(imageFile.path, {
        folder: 'fashion-products',
        use_filename: true,
        unique_filename: false,
        resource_type: 'image',
      });
      imageUrl = uploadResult.secure_url;
      try { fs.unlinkSync(imageFile.path); } catch(e) {}
    }

    const [result] = await db.query(
      'INSERT INTO products (name, price, description, imageUrl, createdAt) VALUES (?, ?, ?, ?, NOW())',
      [name, price, description || null, imageUrl]
    );

    return this.get(result.insertId);
  },

  async update(id, { name, price, description, imageFile }) {
    const existing = await this.get(id);
    if (!existing) return null;

    let imageUrl = existing.imageUrl;

    if (imageFile) {
      const uploadResult = await cloudinary.uploader.upload(imageFile.path, {
        folder: 'fashion-products',
        use_filename: true,
        unique_filename: false,
        resource_type: 'image',
      });
      imageUrl = uploadResult.secure_url;
      try { fs.unlinkSync(imageFile.path); } catch(e) {}

      const publicId = getPublicIdFromUrl(existing.imageUrl);
      if (publicId) {
        try { await cloudinary.uploader.destroy(publicId); } catch(e) {}
      }
    }

    await db.query(
      'UPDATE products SET name = ?, price = ?, description = ?, imageUrl = ? WHERE id = ?',
      [
        name || existing.name,
        price || existing.price,
        description || existing.description,
        imageUrl,
        id
      ]
    );

    return this.get(id);
  },

  async remove(id) {
    const existing = await this.get(id);
    if (!existing) return null;

    await db.query('DELETE FROM products WHERE id = ?', [id]);

    const publicId = getPublicIdFromUrl(existing.imageUrl);
    if (publicId) {
      try { await cloudinary.uploader.destroy(publicId); } catch(e) {}
    }

    return true;
  }
};

module.exports = ProductService;
