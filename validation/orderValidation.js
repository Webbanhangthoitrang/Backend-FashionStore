const Joi = require('joi');

const createOrder = Joi.object({
  cartId: Joi.number().integer().required(),
  addressId: Joi.number().integer().required(),
});

module.exports = {
  createOrder
};
