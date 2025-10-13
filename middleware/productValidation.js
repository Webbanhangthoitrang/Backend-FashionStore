const Joi = require('joi');

const createProduct = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().required(),
  description: Joi.string().optional(),
  categoryId: Joi.number().required(),
  sku: Joi.string().required(),
  color: Joi.string().optional(),
  size: Joi.string().optional(),
  stock: Joi.number().required(),
});

const updateProduct = Joi.object({
  name: Joi.string().optional(),
  price: Joi.number().optional(),
  description: Joi.string().optional(),
  categoryId: Joi.number().optional(),
  sku: Joi.string().optional(),
  color: Joi.string().optional(),
  size: Joi.string().optional(),
  stock: Joi.number().optional(),
});

module.exports = { createProduct, updateProduct };
