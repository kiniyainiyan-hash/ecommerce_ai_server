/**
 * Error Handling Middleware
 * Centralized error handling for the application
 */

const { sendError } = require('../utils/responseUtils');

/**
 * Handle Mongoose validation errors
 * @param {Error} err - Mongoose error
 * @returns {Object} - Formatted error response
 */
const handleValidationError = (err) => {
  const errors = Object.values(err.errors).map(val => ({
    field: val.path,
    message: val.message
  }));

  return {
    message: 'Validation Error',
    statusCode: 400,
    errors
  };
};

/**
 * Handle Mongoose duplicate key errors
 * @param {Error} err - Mongoose error
 * @returns {Object} - Formatted error response
 */
const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];

  return {
    message: `${field} '${value}' already exists`,
    statusCode: 409,
    errors: [{ field, message: `${field} already exists` }]
  };
};

/**
 * Handle Mongoose cast errors (invalid ObjectId)
 * @param {Error} err - Mongoose error
 * @returns {Object} - Formatted error response
 */
const handleCastError = (err) => {
  return {
    message: `Invalid ${err.path}: ${err.value}`,
    statusCode: 400,
    errors: [{ field: err.path, message: `Invalid ${err.path}` }]
  };
};

/**
 * Handle JWT errors
 * @param {Error} err - JWT error
 * @returns {Object} - Formatted error response
 */
const handleJWTError = () => {
  return {
    message: 'Invalid token. Please log in again.',
    statusCode: 401,
    errors: null
  };
};

/**
 * Handle JWT expiration errors
 * @param {Error} err - JWT error
 * @returns {Object} - Formatted error response
 */
const handleJWTExpiredError = () => {
  return {
    message: 'Your token has expired. Please log in again.',
    statusCode: 401,
    errors: null
  };
};

/**
 * Main error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    name: err.name
  });

  // Handle specific error types
  if (err.name === 'ValidationError') {
    error = handleValidationError(err);
  } else if (err.code === 11000) {
    error = handleDuplicateKeyError(err);
  } else if (err.name === 'CastError') {
    error = handleCastError(err);
  } else if (err.name === 'JsonWebTokenError') {
    error = handleJWTError();
  } else if (err.name === 'TokenExpiredError') {
    error = handleJWTExpiredError();
  }

  // Default error response
  const statusCode = error.statusCode || err.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  const errors = error.errors || null;

  return sendError(res, message, statusCode, errors);
};

/**
 * Handle 404 - Route not found
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

module.exports = {
  errorHandler,
  notFound
};
