const AppError = require('../utils/AppError');
const config = require('../config');

const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  // Log the stack only: the full error object can carry request or row data.
  if (statusCode >= 500) {
    console.error(`${req.method} ${req.path} failed:`, err.stack || err);
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(config.env === 'development' && err.errors && { details: err.errors }),
  });
};

const notFound = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

module.exports = { errorHandler, notFound };
