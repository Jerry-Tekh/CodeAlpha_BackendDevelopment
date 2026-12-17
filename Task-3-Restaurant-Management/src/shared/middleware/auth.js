import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../errors/AppError.js";
export function authenticate(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : null;
    if (!token) throw new AppError("Authentication is required.", 401, "UNAUTHENTICATED");
    req.user = jwt.verify(token, env.JWT_SECRET);
    next();
  } catch (error) { next(error instanceof AppError ? error : new AppError("Invalid or expired access token.", 401, "INVALID_TOKEN")); }
}
export function authorize(...roles) {
  return (req, res, next) => roles.includes(req.user?.role) ? next() : next(new AppError("You do not have permission to perform this action.", 403, "FORBIDDEN"));
}
