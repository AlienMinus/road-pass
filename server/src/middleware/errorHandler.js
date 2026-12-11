/**
 * Global Express error-handling middleware.
 */
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: err.message,
  });
}

module.exports = { errorHandler };
