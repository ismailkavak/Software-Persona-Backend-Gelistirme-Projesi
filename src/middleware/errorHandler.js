const notFoundHandler = (req, res, next) => {
  const error = new Error("Route not found.");
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(err.errors && { errors: err.errors }),
  });
};

module.exports = { notFoundHandler, errorHandler };
