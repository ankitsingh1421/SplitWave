const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");

module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(
      400,
      "Please check your input and try again.",
      errors.array().map((e) => ({ field: e.path, message: e.msg }))
    );
  }
  next();
};
