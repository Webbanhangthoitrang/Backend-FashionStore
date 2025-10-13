// routes/addresses.js
const express = require('express');
const router = express.Router();
const addressesController = require('../controllers/addressesController');
const { customerAuth } = require('../middleware/auth');
const { validateBody } = require('../middleware/validation');
const Joi = require('joi');

/** Joi schema cho tạo và cập nhật địa chỉ */
const addressSchema = Joi.object({
  fullName: Joi.string().required(),
  phone: Joi.string().required(),
  addressLine: Joi.string().required(),
  city: Joi.string().required(),
  province: Joi.string().required(),
  postalCode: Joi.string().required(),
  country: Joi.string().optional()
});

/**
 * @swagger
 * tags:
 *   name: Addresses
 *   description: User address management APIs
 */

/**
 * @swagger
 * /api/addresses:
 *   get:
 *     summary: Get user's addresses
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of addresses
 *   post:
 *     summary: Create a new address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Address'
 *     responses:
 *       201:
 *         description: Address created
 */

/**
 * @swagger
 * /api/addresses/{id}:
 *   put:
 *     summary: Update an address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Address'
 *     responses:
 *       200:
 *         description: Address updated
 *   delete:
 *     summary: Delete an address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Address deleted
 */

// Routes
router.get('/', customerAuth(), addressesController.list);
router.post('/', customerAuth(), validateBody(addressSchema), addressesController.create);
router.put('/:id', customerAuth(), validateBody(addressSchema), addressesController.update);
router.delete('/:id', customerAuth(), addressesController.remove);

module.exports = router;
