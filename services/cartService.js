const db = require('../config/database');

const CartService = {
  async getCartByUserId(userId) {
    const [carts] = await db.query('SELECT * FROM carts WHERE userId = ?', [userId]);
    return carts[0] || null;
  },

  async createCart(userId) {
    const [result] = await db.query('INSERT INTO carts (userId, createdAt) VALUES (?, NOW())', [userId]);
    return { id: result.insertId, userId };
  },

  async addItem(cartId, productVariantId, quantity) {
    const [existing] = await db.query(
      'SELECT * FROM cart_items WHERE cartId = ? AND productVariantId = ?',
      [cartId, productVariantId]
    );

    if (existing[0]) {
      await db.query(
        'UPDATE cart_items SET quantity = quantity + ? WHERE id = ?',
        [quantity, existing[0].id]
      );
      return existing[0];
    } else {
      const [result] = await db.query(
        'INSERT INTO cart_items (cartId, productVariantId, quantity, createdAt) VALUES (?, ?, ?, NOW())',
        [cartId, productVariantId, quantity]
      );
      return { id: result.insertId, cartId, productVariantId, quantity };
    }
  },

  async removeItem(cartId, itemId) {
    await db.query('DELETE FROM cart_items WHERE id = ? AND cartId = ?', [itemId, cartId]);
  },

  async getItems(cartId) {
    const [items] = await db.query(
      `SELECT ci.id, ci.quantity, pv.id as productVariantId, pv.sku, pv.color, pv.size, pv.price, pv.imageUrl
       FROM cart_items ci
       JOIN product_variants pv ON ci.productVariantId = pv.id
       WHERE ci.cartId = ?`,
      [cartId]
    );
    return items;
  }
};

module.exports = CartService;
