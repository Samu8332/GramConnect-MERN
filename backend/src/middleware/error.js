const AppError = require("../utils/AppError");

const notFound = (req, res, next) => next(new AppError("Route not found", 404, "NOT_FOUND"));

function duplicateResponse(err) {
  const keys = Object.keys(err.keyPattern || err.keyValue || {});
  const field = keys.length === 1 && ["email", "mobile"].includes(keys[0])
    ? keys[0]
    : undefined;

  if (field === "email") {
    return { field, message: "An account with this email already exists." };
  }
  if (field === "mobile") {
    return { field, message: "An account with this mobile number already exists." };
  }
  return { message: "A record with the supplied unique value already exists." };
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || "Server error";
  let code = err.code || "SERVER_ERROR";
  let field;

  if (err.name === "ValidationError") { status = 400; code = "VALIDATION"; message = Object.values(err.errors).map(e => e.message).join(", "); }
  if (err.name === "CastError") { status = 400; code = "BAD_ID"; message = "Invalid id"; }
  if (err.code === 11000) {
    status = 409;
    code = "DUPLICATE";
    const duplicate = duplicateResponse(err);
    message = duplicate.message;
    field = duplicate.field;
  }
  if (err.name === "MulterError") { status = 400; code = "UPLOAD"; message = err.message; }

  if (status >= 500) console.error(err);
  res.status(status).json({
    success: false,
    code,
    message: status >= 500 && process.env.NODE_ENV === "production" ? "Server error" : message,
    ...(field ? { field } : {})
  });
}

module.exports = { notFound, errorHandler };
