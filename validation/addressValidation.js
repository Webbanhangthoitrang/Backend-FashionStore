const Joi = require('joi');

const createAddress = Joi.object({
  street: Joi.string().min(1).max(255).required(),
  city: Joi.string().min(1).max(100).required(),
  state: Joi.string().allow('', null),
  zip: Joi.string().allow('', null),
  country: Joi.string().allow('', null),
});

module.exports = {
  createAddress
};
