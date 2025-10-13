const Joi = require('joi');
const responseHelper = require('../utils/responseHelper');

/**
 * Generic validate function
 * @param {Joi.Schema} schema - Joi validation schema
 * @param {string} property - 'body' | 'params' | 'query'
 */
const validate = (schema, property = 'body', options = {}) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: options.stripUnknown || false,
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
        value: detail.context?.value
      }));

      if (process.env.NODE_ENV === 'development') {
        console.log(`Validation error (${property}):`, errorDetails);
      }

      return responseHelper.validationError(res, errorDetails, 400);
    }

    if (options.stripUnknown) req[property] = value;

    next();
  };
};

const validateBody = (schema, options = { stripUnknown: true }) => validate(schema, 'body', options);
const validateParams = (schema, options = {}) => validate(schema, 'params', options);

module.exports = { validate, validateBody, validateParams };
