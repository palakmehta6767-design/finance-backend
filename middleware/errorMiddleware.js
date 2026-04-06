class AppError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = String(statusCode).startsWith("4") ? "fail" : "error";
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const notFoundHandler = (req, res, next) => {
  next(new AppError(404, `Route not found: ${req.originalUrl}`));
};

const formatMongooseValidationError = (err) => {
  return Object.values(err.errors || {}).map((item) => ({
    field: item.path,
    message: item.message
  }));
};

const normalizeError = (err) => {
  if (err instanceof AppError) return err;

  if (err instanceof SyntaxError && Object.prototype.hasOwnProperty.call(err, "body")) {
    return new AppError(400, "Invalid JSON payload");
  }

  if (err.name === "ValidationError") {
    return new AppError(400, "Validation failed", formatMongooseValidationError(err));
  }

  if (err.name === "CastError") {
    return new AppError(400, `Invalid value for '${err.path}'`);
  }

  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || {})[0] || "field";
    return new AppError(409, `${duplicateField} already exists`);
  }

  if (err.name === "TokenExpiredError") {
    return new AppError(401, "Token expired");
  }

  if (err.name === "JsonWebTokenError") {
    return new AppError(401, "Invalid token");
  }

  return new AppError(500, "Internal server error");
};

const errorHandler = (err, req, res, next) => {
  const normalized = normalizeError(err);

  const response = {
    success: false,
    status: normalized.status,
    message: normalized.message
  };

  if (normalized.details) {
    response.details = normalized.details;
  }

  if (process.env.NODE_ENV !== "production" && normalized.statusCode === 500) {
    response.debug = err.message;
  }

  res.status(normalized.statusCode).json(response);
};

module.exports = {
  AppError,
  asyncHandler,
  notFoundHandler,
  errorHandler
};
