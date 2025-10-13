// middleware/errorHandler.js
const responseHelper = require('../utils/responseHelper');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // Log chi tiết
  logger.error('Error caught by errorHandler:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    user: req.user || null,
    userAgent: req.get('User-Agent')
  });

  let error = {
    message: err.message || 'Internal Server Error',
    statusCode: err.statusCode || 500
  };

  // MySQL / DB errors
  if (err.code === 'ER_DUP_ENTRY') {
    error.message = 'Duplicate entry found';
    error.statusCode = 400;
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    error.message = 'Referenced record does not exist';
    error.statusCode = 400;
  }
  if (err.code === 'ECONNREFUSED') {
    error.message = 'Database connection failed';
    error.statusCode = 503;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = 'Invalid token';
    error.statusCode = 401;
  }
  if (err.name === 'TokenExpiredError') {
    error.message = 'Token expired';
    error.statusCode = 401;
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    error.message = 'Validation failed';
    error.statusCode = 400;
  }
  if (err.isJoi && err.details) {
    error.message = err.details.map(d => d.message.replace(/"/g, '')).join(', ');
    error.statusCode = 400;
  }

  // Cast / Mongo errors
  if (err.name === 'CastError') {
    error.message = 'Invalid ID format';
    error.statusCode = 400;
  }

  responseHelper.error(res, error.message, error.statusCode);
};

module.exports = errorHandler;
