const express = require("express");
const router = express.Router();
const orderController = require("../controllers/ordersController");
const { auth, adminAuth, customerAuth } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: API quản lý đơn hàng
 */

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Tạo đơn hàng từ giỏ hàng
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - addressId
 *             properties:
 *               addressId:
 *                 type: integer
 *                 example: 1
 *               paymentMethod:
 *                 type: string
 *                 enum: [COD, VNPAY, MOMO]
 *                 example: COD
 *     responses:
 *       201:
 *         description: Order created
 */
router.post("/", customerAuth(), orderController.create);

// User lấy đơn hàng của chính mình
router.get("/mine", customerAuth(), orderController.getMine);

// Buy now - đặt hàng trực tiếp 1 sản phẩm
router.post("/buy-now", customerAuth(), orderController.buyNow);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Lấy tất cả đơn hàng (chỉ admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách đơn hàng
 */
router.get("/", adminAuth(), orderController.getAll);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Lấy chi tiết đơn hàng theo ID
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Chi tiết đơn hàng
 *       404:
 *         description: Order not found
 */
router.get("/:id", auth, orderController.getById);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   put:
 *     summary: Cập nhật trạng thái đơn hàng (admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 example: shipped
 *     responses:
 *       200:
 *         description: Trạng thái đơn hàng đã cập nhật
 *       404:
 *         description: Order not found
 */
router.put("/:id/status", adminAuth(), orderController.updateStatus);

/**
 * @swagger
 * /api/orders/{id}:
 *   delete:
 *     summary: Xóa đơn hàng (admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order deleted
 *       404:
 *         description: Order not found
 */
router.delete("/:id", adminAuth(), orderController.remove);

// User hủy đơn của chính mình
router.post("/:id/cancel", customerAuth(), orderController.cancel);

// Lịch sử trạng thái đơn hàng
router.get("/:id/history", auth, orderController.history);

module.exports = router;
