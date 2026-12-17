import { ZodError } from "zod";

export function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const error = new Error("Request validation failed");
    error.statusCode = 400;
    error.code = "VALIDATION_ERROR";
    error.details = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));
    throw error;
  }
  return result.data;
}

export function notFound(message = "Resource not found") {
  const error = new Error(message);
  error.statusCode = 404;
  error.code = "NOT_FOUND";
  return error;
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ZodError) {
    return res.status(400).json({ success: false, message: "Validation failed", details: error.issues });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with this unique value already exists",
      code: "DUPLICATE_RECORD",
      fields: Object.keys(error.keyPattern || {})
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid resource ID or value", code: "INVALID_ID" });
  }

  const status = error.statusCode || (error.name === "MulterError" ? 400 : 500);
  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error" : error.message,
    ...(error.code ? { code: error.code } : {}),
    ...(error.details ? { details: error.details } : {})
  });
}
