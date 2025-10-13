const { Order, OrderItem, ProductVariant, Cart, CartItem, OrderStatusHistory } = require("../models");
const responseHelper = require("../utils/responseHelper");
const { sequelize } = require("../models");

// =======================
// CREATE - Tạo đơn hàng
// =======================
exports.create = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const userId = req.user.id;
  const { addressId, paymentMethod = "COD" } = req.body;

    if (!addressId) return responseHelper.error(res, "addressId is required", 400);

    // Lấy giỏ hàng
    const cart = await Cart.findOne({ where: { userId }, include: [{ model: CartItem, as: "cartItems" }] });
    if (!cart || !cart.cartItems.length) return responseHelper.error(res, "Cart empty", 400);

    // Tính tổng tiền
    let total = 0;
    for (const item of cart.cartItems) {
      const variant = await ProductVariant.findByPk(item.productVariantId);
      total += variant.price * item.quantity;
    }

    // Tạo order
    const order = await Order.create(
      {
        userId,
        addressId,
        total,
        status: "Pending",
        paymentMethod,
      },
      { transaction: t }
    );

    // Ghi nhận lịch sử trạng thái đầu tiên
    await OrderStatusHistory.create({
      orderId: order.id,
      fromStatus: null,
      toStatus: "Pending",
      changedBy: userId,
      changedAt: new Date(),
    }, { transaction: t });

    // Tạo order_items
    for (const item of cart.cartItems) {
      const variant = await ProductVariant.findByPk(item.productVariantId);
      await OrderItem.create(
        {
          orderId: order.id,
          productVariantId: item.productVariantId,
          quantity: item.quantity,
          price: variant.price,
        },
        { transaction: t }
      );
    }

    // Xóa giỏ hàng
    await CartItem.destroy({ where: { cartId: cart.id }, transaction: t });

    await t.commit();
    responseHelper.success(res, { orderId: order.id, total, status: "Pending" }, "Order created", 201);
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// =======================
// READ - Lấy tất cả đơn hàng
// =======================
exports.getAll = async (req, res, next) => {
  try {
    const orders = await Order.findAll({ include: [{ model: OrderItem, as: "orderItems" }] });
    responseHelper.success(res, orders, "Orders fetched");
  } catch (err) {
    next(err);
  }
};

// Lấy đơn hàng theo ID
exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id, { include: [{ model: OrderItem, as: "orderItems" }] });
    if (!order) return responseHelper.error(res, "Order not found", 404);

    responseHelper.success(res, order, "Order fetched");
  } catch (err) {
    next(err);
  }
};

// Lấy đơn hàng của chính user hiện tại
exports.getMine = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const orders = await Order.findAll({
      where: { userId },
      include: [{ model: OrderItem, as: "orderItems" }],
      order: [["createdAt", "DESC"]],
    });
    responseHelper.success(res, orders, "My orders fetched");
  } catch (err) {
    next(err);
  }
};

// =======================
// UPDATE - Cập nhật trạng thái
// =======================
exports.updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByPk(id);
    if (!order) return responseHelper.error(res, "Order not found", 404);

    const fromStatus = order.status;
    order.status = status;
    await order.save();

    // Lưu lịch sử thay đổi
    await OrderStatusHistory.create({
      orderId: order.id,
      fromStatus,
      toStatus: status,
      changedBy: req.user?.id || 0,
      changedAt: new Date(),
    });

    responseHelper.success(res, { id, status }, "Order status updated");
  } catch (err) {
    next(err);
  }
};

// =======================
// DELETE - Xóa đơn hàng
// =======================
exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id);
    if (!order) return responseHelper.error(res, "Order not found", 404);

    await OrderItem.destroy({ where: { orderId: id } });
    await order.destroy();

    responseHelper.success(res, null, "Order deleted");
  } catch (err) {
    next(err);
  }
};

// =======================
// CANCEL - User hủy đơn của mình (khi còn Pending)
// =======================
exports.cancel = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const order = await Order.findByPk(id);
    if (!order || order.userId !== userId) return responseHelper.error(res, "Order not found", 404);
    if (order.status !== "Pending") return responseHelper.error(res, "Only Pending order can be cancelled", 400);

    const fromStatus = order.status;
    order.status = "Cancelled";
    await order.save();

    await OrderStatusHistory.create({
      orderId: order.id,
      fromStatus,
      toStatus: "Cancelled",
      changedBy: userId,
      changedAt: new Date(),
    });

    responseHelper.success(res, { id, status: order.status }, "Order cancelled");
  } catch (err) {
    next(err);
  }
};

// =======================
// HISTORY - Lấy lịch sử trạng thái của đơn
// =======================
exports.history = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id);
    if (!order) return responseHelper.error(res, "Order not found", 404);

    const history = await OrderStatusHistory.findAll({ where: { orderId: id }, order: [["changedAt", "ASC"]] });
    responseHelper.success(res, history, "Order status history fetched");
  } catch (err) {
    next(err);
  }
};

// =======================
// BUY NOW - Đặt hàng ngay không cần thêm giỏ
// =======================
exports.buyNow = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const userId = req.user.id;
    const { productVariantId, quantity = 1, addressId, paymentMethod = "COD" } = req.body;
    if (!productVariantId || !addressId) return responseHelper.error(res, "productVariantId and addressId are required", 400);

    const variant = await ProductVariant.findByPk(productVariantId);
    if (!variant) return responseHelper.error(res, "Variant not found", 404);

    const total = Number(variant.price) * Number(quantity);
    const order = await Order.create({ userId, addressId, total, status: "Pending", paymentMethod }, { transaction: t });
    await OrderItem.create({ orderId: order.id, productVariantId, quantity, price: variant.price }, { transaction: t });
    await OrderStatusHistory.create({ orderId: order.id, fromStatus: null, toStatus: "Pending", changedBy: userId, changedAt: new Date() }, { transaction: t });

    await t.commit();
    responseHelper.success(res, { orderId: order.id, total, status: "Pending" }, "Order created", 201);
  } catch (err) {
    await t.rollback();
    next(err);
  }
};
