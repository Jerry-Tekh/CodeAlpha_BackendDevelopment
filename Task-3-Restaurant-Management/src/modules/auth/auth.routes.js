import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { User } from "./user.model.js";
import { env } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
const router = Router();
const schema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().email(), password: z.string().min(10).max(128) });
router.post("/register", async (req, res, next) => {
  try {
    const input = schema.parse(req.body);
    if (await User.exists({ email: input.email.toLowerCase() })) throw new AppError("An account with this email already exists.", 409, "EMAIL_IN_USE");
    const count = await User.countDocuments();
    const user = await User.create({ name: input.name, email: input.email, passwordHash: await bcrypt.hash(input.password, 12), role: count === 0 ? "admin" : "staff" });
    res.status(201).json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});
router.post("/login", async (req, res, next) => {
  try {
    const input = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
    const user = await User.findOne({ email: input.email.toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) throw new AppError("Email or password is incorrect.", 401, "INVALID_CREDENTIALS");
    const token = jwt.sign({ sub: user.id, role: user.role, name: user.name }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
    res.json({ success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
  } catch (error) { next(error); }
});
export default router;
