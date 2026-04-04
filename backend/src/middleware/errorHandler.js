import { HttpError } from "../utils/httpError.js";

export function notFoundHandler(_req, _res, next) {
  next(new HttpError(404, "NOT_FOUND", "Route not found."));
}

export function errorHandler(error, _req, res, _next) {
  const status = error.status || 500;
  const code = error.code || "INTERNAL_ERROR";
  const message = error.message || "Unexpected server error.";

  console.error(`[${code}] ${message}`, error.details || "");

  return res.status(status).json({
    error: message,
    code,
    ...(error.details ? { details: error.details } : {}),
  });
}

