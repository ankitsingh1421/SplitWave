const ApiError = require("../utils/ApiError");

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details || undefined,
    });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      details: Object.values(err.errors).map((e) => e.message),
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "That record already exists.",
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid identifier." });
  }

  console.error(err);
  return res.status(500).json({
    success: false,
    message: "Something went wrong on our end. Please try again.",
  });
}

function notFound(req, res) {
  res.status(404).json({ success: false, message: "Route not found." });
}

module.exports = { errorHandler, notFound };
