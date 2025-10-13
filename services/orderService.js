const db = require('../config/database');

const OrderService = {
  async createOrder(userId, addressId, items) {
    let total = 0;
    for (const item of items) {
      const [variant] = await db.query('SELECT price FROM product_variants WHERE id = ?', [item.productVariantId]);
      total += variant[0].price * item.quantity;
    }

    const [orderResult] = await db.query(
      'INSERT INTO orders (userId, addressId, total, status, paymentMethod, createdAt) VALUES (?, ?, ?, "pending", "COD", NOW())',
      [userId, addressId, total]
    );

    const orderId = orderResult.insertId;
    for (const item of items) {
      const [variant] = await db.query('SELECT price FROM product_variants WHERE id = ?', [item.productVariantId]);
      await db.query(
        'INSERT INTO order_items (orderId, productVariantId, quantity, price, createdAt) VALUES (?, ?, ?, ?, NOW())',
        [orderId, item.productVariantId, item.quantity, variant[0].price]
      );
    }
    return orderId;
  },

  async getOrders() {
    const [orders] = await db.query('SELECT * FROM orders ORDER BY createdAt DESC');
    return orders;
  },

  async getOrderById(orderId) {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ? LIMIT 1', [orderId]);
    return orders[0] || null;
  }
};

module.exports = OrderService;
