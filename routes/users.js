const express = require('express');
const router = express.Router();
const db = require('../config/database');
const responseHelper = require('../utils/responseHelper');
const { adminAuth, auth, customerAuth } = require('../middleware/auth');
const usersController = require('../controllers/usersController');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management APIs
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   name:
 *                     type: string
 *                     example: John Doe
 *                   email:
 *                     type: string
 *                     example: john@example.com
 *                   roleId:
 *                     type: integer
 *                     example: 2
 */

// Admin lấy tất cả user
router.get('/', adminAuth(), async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, roleId FROM users ORDER BY createdAt DESC'
    );
    responseHelper.success(res, rows, 'Users fetched');
  } catch (err) {
    next(err);
  }
});

module.exports = router;

// ========== Profile endpoints (User) ==========
// View current user (already at /api/auth/me)
// Update profile (name, email)
router.put('/me', auth, usersController.updateProfile);

// Change password
router.put('/change-password', auth, usersController.changePassword);

