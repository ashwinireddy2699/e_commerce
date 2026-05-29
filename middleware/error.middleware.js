import AppError from "../utils/AppError.js";

const handleCastErrorDB = (err) => {
  return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
};

const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];

  return new AppError(`${field} '${value}' already exists`, 400);
};

const handleValidationErrorDB = (err) => {
  const messages = Object.values(err.errors).map((error) => error.message);

  return new AppError(messages.join(". "), 400);
};

export const errorHandler = (err, req, res, next) => {
  let error = err;

  if (error.name === "CastError") {
    error = handleCastErrorDB(error);
  }

  if (error.code === 11000) {
    error = handleDuplicateFieldsDB(error);
  }

  if (error.name === "ValidationError") {
    error = handleValidationErrorDB(error);
  }

  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    status: error.status || "error",
    message: error.message || "Internal Server Error",
  });
};