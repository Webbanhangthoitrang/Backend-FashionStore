const Joi = require('joi');

const createProduct = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  price: Joi.number().positive().precision(2).required(),
  description: Joi.string().allow('', null),
});

const updateProduct = Joi.object({
  name: Joi.string().min(1).max(255),
  price: Joi.number().positive().precision(2),
  description: Joi.string().allow('', null),
});

module.exports = {
  createProduct,
  updateProduct
};
