import { validationResult } from "express-validator";

import { HttpError } from "../utils/httpError.js";

export function validateRequest(req, _res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return next(
      new HttpError(422, "VALIDATION_ERROR", "Validation failed.", result.array().map((error) => ({
        field: error.path,
        message: error.msg,
        value: error.value,
      }))),
    );
  }

  return next();
}

