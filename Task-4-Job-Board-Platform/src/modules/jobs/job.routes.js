import { Router } from "express";
import { z } from "zod";
import Job from "../../models/Job.js";
import Employer from "../../models/Employer.js";
import Application from "../../models/Application.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate, notFound } from "../../utils/http.js";

const router = Router();
const schema = z.object({
  employer: z.string().regex(/^[a-f\d]{24}$/i),
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(30).max(10000),
  requirements: z.array(z.string().trim().min(1).max(300)).max(40).optional(),
  location: z.string().trim().min(2).max(150),
  employmentType: z.enum(["full-time", "part-time", "contract", "internship", "temporary"]),
  workplaceType: z.enum(["onsite", "remote", "hybrid"]).optional(),
  salaryMin: z.number().nonnegative().optional(),
  salaryMax: z.number().nonnegative().optional(),
  currency: z.string().trim().length(3).optional(),
  status: z.enum(["draft", "published", "closed"]).optional(),
  expiresAt: z.string().datetime().optional()
}).strict();

router.post("/", asyncHandler(async (req, res) => {
  const data = validate(schema, req.body);
  if (data.salaryMin !== undefined && data.salaryMax !== undefined && data.salaryMax < data.salaryMin) {
    const error = new Error("salaryMax must be greater than or equal to salaryMin");
    error.statusCode = 400;
    throw error;
  }
  if (!await Employer.exists({ _id: data.employer })) throw notFound("Employer not found");
  const job = await Job.create({ ...data, expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined });
  res.status(201).json({ success: true, data: job });
}));

router.get("/", asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const now = new Date();
  const filter = {
    status: "published",
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }]
  };
  if (req.query.location) filter.location = { $regex: String(req.query.location).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (req.query.employmentType) filter.employmentType = req.query.employmentType;
  if (req.query.workplaceType) filter.workplaceType = req.query.workplaceType;
  if (req.query.employer) filter.employer = req.query.employer;
  if (req.query.q) filter.$text = { $search: String(req.query.q) };
  const [items, total] = await Promise.all([
    Job.find(filter).populate("employer", "companyName location website").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter)
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const job = await Job.findOne({
    _id: req.params.id,
    status: "published",
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }]
  }).populate("employer", "companyName description location website");
  if (!job) throw notFound("Published job not found");
  res.json({ success: true, data: job });
}));

router.patch("/:id", asyncHandler(async (req, res) => {
  const data = validate(schema.omit({ employer: true }).partial(), req.body);
  if (Object.keys(data).length === 0) {
    const error = new Error("At least one field must be provided");
    error.statusCode = 400;
    throw error;
  }
  if (data.salaryMin !== undefined && data.salaryMax !== undefined && data.salaryMax < data.salaryMin) {
    const error = new Error("salaryMax must be greater than or equal to salaryMin");
    error.statusCode = 400;
    throw error;
  }
  const existing = await Job.findById(req.params.id);
  if (!existing) throw notFound("Job not found");
  const nextMin = data.salaryMin ?? existing.salaryMin;
  const nextMax = data.salaryMax ?? existing.salaryMax;
  if (nextMin !== undefined && nextMax !== undefined && nextMax < nextMin) {
    const error = new Error("salaryMax must be greater than or equal to salaryMin");
    error.statusCode = 400;
    throw error;
  }
  Object.assign(existing, data, data.expiresAt ? { expiresAt: new Date(data.expiresAt) } : {});
  await existing.save();
  res.json({ success: true, data: existing });
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw notFound("Job not found");
  if (await Application.exists({ job: job._id })) {
    const error = new Error("Job has applications; close it instead of deleting it");
    error.statusCode = 409;
    error.code = "JOB_HAS_APPLICATIONS";
    throw error;
  }
  await job.deleteOne();
  res.json({ success: true, message: "Job deleted" });
}));

export default router;
