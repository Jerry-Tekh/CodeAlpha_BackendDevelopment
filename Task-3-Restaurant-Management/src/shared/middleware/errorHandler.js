export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, error: { code: "ROUTE_NOT_FOUND", message: "Route not found." } });
}
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = error.statusCode || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ success: false, error: { code: error.code || "INTERNAL_ERROR", message: status >= 500 ? "An unexpected error occurred." : error.message } });
}
