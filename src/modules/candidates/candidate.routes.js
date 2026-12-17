import { Router } from "express";
import { z } from "zod";
import Candidate from "../../models/Candidate.js";
import Resume from "../../models/Resume.js";
import { unlink } from "node:fs/promises";
import Application from "../../models/Application.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate, notFound } from "../../utils/http.js";

const router = Router();
const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30).optional(),
  location: z.string().trim().max(150).optional(),
  headline: z.string().trim().max(160).optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(40).optional()
}).strict();

router.post("/", asyncHandler(async (req, res) => {
  const candidate = await Candidate.create(validate(schema, req.body));
  res.status(201).json({ success: true, data: candidate });
}));

router.get("/", asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const [items, total] = await Promise.all([
    Candidate.find().populate("resume", "originalName size createdAt").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Candidate.countDocuments()
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).populate("resume", "originalName size createdAt");
  if (!candidate) throw notFound("Candidate not found");
  res.json({ success: true, data: candidate });
}));

router.patch("/:id", asyncHandler(async (req, res) => {
  const data = validate(schema.partial(), req.body);
  if (Object.keys(data).length === 0) {
    const error = new Error("At least one field must be provided");
    error.statusCode = 400;
    throw error;
  }
  const candidate = await Candidate.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }).populate("resume", "originalName size createdAt");
  if (!candidate) throw notFound("Candidate not found");
  res.json({ success: true, data: candidate });
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) throw notFound("Candidate not found");
  if (await Application.exists({ candidate: candidate._id })) {
    const error = new Error("Candidate has applications and cannot be deleted");
    error.statusCode = 409;
    error.code = "CANDIDATE_HAS_APPLICATIONS";
    throw error;
  }
  if (candidate.resume) {
    const resume = await Resume.findById(candidate.resume);
    if (resume) {
      await unlink(resume.path).catch(() => {});
      await resume.deleteOne();
    }
  }
  await candidate.deleteOne();
  res.json({ success: true, message: "Candidate deleted" });
}));

router.get("/:id/applications", asyncHandler(async (req, res) => {
  if (!await Candidate.exists({ _id: req.params.id })) throw notFound("Candidate not found");
  const applications = await Application.find({ candidate: req.params.id }).populate("job", "title location status employmentType").sort({ createdAt: -1 });
  res.json({ success: true, data: applications });
}));

export default router;
