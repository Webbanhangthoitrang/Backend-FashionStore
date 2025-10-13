// controllers/cartController.js
const db = require("../config/database");
const responseHelper = require("../utils/responseHelper");

// Lấy giỏ hàng của user
exports.getCart = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [carts] = await db.query("SELECT * FROM carts WHERE userId = ?", [userId]);
    let cart = carts[0];

    if (!cart) {
      const [result] = await db.query(
        "INSERT INTO carts (userId, createdAt) VALUES (?, NOW())",
        [userId]
      );
      cart = { id: result.insertId, userId };
    }

    const [items] = await db.query(
      `SELECT 
         ci.id,
         ci.quantity,
         pv.id AS productVariantId,
         pv.productId,
         p.name AS productName,
         pv.sku,
         pv.color,
         pv.size,
         pv.price,
         pv.imageUrl
       FROM cart_items ci
       JOIN product_variants pv ON ci.productVariantId = pv.id
       JOIN products p ON pv.productId = p.id
       WHERE ci.cartId = ?`,
      [cart.id]
    );

    responseHelper.success(res, { cartId: cart.id, items }, "Cart fetched");
  } catch (err) {
    next(err);
  }
};

// Thêm sản phẩm vào giỏ hàng
exports.addItem = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { productVariantId, quantity } = req.body;

    if (!productVariantId || !quantity || quantity <= 0) {
      return responseHelper.error(res, "Invalid productVariantId or quantity", 400);
    }

    const [carts] = await db.query("SELECT * FROM carts WHERE userId = ?", [userId]);
    let cart = carts[0];

    if (!cart) {
      const [result] = await db.query(
        "INSERT INTO carts (userId, createdAt) VALUES (?, NOW())",
        [userId]
      );
      cart = { id: result.insertId, userId };
    }

    const [existing] = await db.query(
      "SELECT * FROM cart_items WHERE cartId = ? AND productVariantId = ?",
      [cart.id, productVariantId]
    );

    if (existing[0]) {
      await db.query(
        "UPDATE cart_items SET quantity = quantity + ? WHERE id = ?",
        [quantity, existing[0].id]
      );
    } else {
      await db.query(
        "INSERT INTO cart_items (cartId, productVariantId, quantity, createdAt) VALUES (?, ?, ?, NOW())",
        [cart.id, productVariantId, quantity]
      );
    }

    responseHelper.success(res, null, "Item added to cart", 201);
  } catch (err) {
    next(err);
  }
};

// Cập nhật số lượng sản phẩm trong giỏ hàng
exports.updateItem = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return responseHelper.error(res, "Quantity must be greater than 0", 400);
    }

    const [carts] = await db.query("SELECT * FROM carts WHERE userId = ?", [userId]);
    if (!carts[0]) return responseHelper.error(res, "Cart not found", 404);

    const cartId = carts[0].id;

    const [items] = await db.query(
      "SELECT * FROM cart_items WHERE id = ? AND cartId = ?",
      [itemId, cartId]
    );
    if (!items[0]) return responseHelper.error(res, "Cart item not found", 404);

    await db.query(
      "UPDATE cart_items SET quantity = ? WHERE id = ? AND cartId = ?",
      [quantity, itemId, cartId]
    );

    responseHelper.success(res, null, "Cart item updated");
  } catch (err) {
    next(err);
  }
};

// Xóa sản phẩm khỏi giỏ hàng
exports.removeItem = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;

    const [carts] = await db.query("SELECT * FROM carts WHERE userId = ?", [userId]);
    if (!carts[0]) return responseHelper.error(res, "Cart not found", 404);

    await db.query(
      "DELETE FROM cart_items WHERE id = ? AND cartId = ?",
      [itemId, carts[0].id]
    );

    responseHelper.success(res, null, "Cart item removed");
  } catch (err) {
    next(err);
  }
};
