import { Router } from "express";
import { z } from "zod";
import Employer from "../../models/Employer.js";
import Job from "../../models/Job.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate, notFound } from "../../utils/http.js";

const router = Router();
const schema = z.object({
  companyName: z.string().trim().min(2).max(120),
  contactName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30).optional(),
  website: z.string().trim().url().max(300).optional(),
  description: z.string().trim().max(2000).optional(),
  location: z.string().trim().max(150).optional()
}).strict();

router.post("/", asyncHandler(async (req, res) => {
  const data = validate(schema, req.body);
  const employer = await Employer.create(data);
  res.status(201).json({ success: true, data: employer });
}));

router.get("/", asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const [items, total] = await Promise.all([
    Employer.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Employer.countDocuments()
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const employer = await Employer.findById(req.params.id);
  if (!employer) throw notFound("Employer not found");
  res.json({ success: true, data: employer });
}));

router.patch("/:id", asyncHandler(async (req, res) => {
  const data = validate(schema.partial(), req.body);
  if (Object.keys(data).length === 0) {
    const error = new Error("At least one field must be provided");
    error.statusCode = 400;
    throw error;
  }
  const employer = await Employer.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!employer) throw notFound("Employer not found");
  res.json({ success: true, data: employer });
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  const employer = await Employer.findById(req.params.id);
  if (!employer) throw notFound("Employer not found");
  const linkedJobs = await Job.exists({ employer: employer._id });
  if (linkedJobs) {
    const error = new Error("Employer cannot be deleted while job listings are linked to it");
    error.statusCode = 409;
    error.code = "EMPLOYER_HAS_JOBS";
    throw error;
  }
  await employer.deleteOne();
  res.json({ success: true, message: "Employer deleted" });
}));

export default router;
