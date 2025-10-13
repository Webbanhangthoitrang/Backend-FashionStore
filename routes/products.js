const express = require('express');
const router = express.Router();
const Joi = require('joi');
const productController = require('../controllers/productController');
const { validateBody, validateParams } = require('../middleware/validation');
const { createProduct, updateProduct } = require('../validation/productValidation');
const adminAuth = require('../middleware/adminAuth');
const { uploadSingleCloud, handleMulterError } = require('../middleware/upload');

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product management APIs
 */

/**
 * @swagger
 * /products:
 *   get:
 *     tags: [Products]
 *     summary: Get list of products
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *     responses:
 *       200:
 *         description: List of products
 */
router.get('/', productController.list);

/**
 * @swagger
 * /products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get single product by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product object
 */
router.get(
  '/:id',
  validateParams(Joi.object({ id: Joi.number().required() })),
  productController.get
);

/**
 * @swagger
 * /products:
 *   post:
 *     tags: [Products]
 *     summary: Create product (admin)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: integer
 *               sku:
 *                 type: string
 *               color:
 *                 type: string
 *               size:
 *                 type: string
 *               price:
 *                 type: number
 *               stock:
 *                 type: integer
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Product created
 */
router.post(
  '/',
  adminAuth,
  uploadSingleCloud,
  handleMulterError,
  validateBody(createProduct),
  productController.create
);

/**
 * @swagger
 * /products/{id}:
 *   put:
 *     tags: [Products]
 *     summary: Update product (admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: integer
 *               sku:
 *                 type: string
 *               color:
 *                 type: string
 *               size:
 *                 type: string
 *               price:
 *                 type: number
 *               stock:
 *                 type: integer
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Product updated
 */
router.put(
  '/:id',
  adminAuth,
  uploadSingleCloud,
  handleMulterError,
  validateParams(Joi.object({ id: Joi.number().required() })),
  validateBody(updateProduct),
  productController.update
);

/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     tags: [Products]
 *     summary: Delete product (admin)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product deleted
 */
router.delete(
  '/:id',
  adminAuth,
  validateParams(Joi.object({ id: Joi.number().required() })),
  productController.remove
);

module.exports = router;
