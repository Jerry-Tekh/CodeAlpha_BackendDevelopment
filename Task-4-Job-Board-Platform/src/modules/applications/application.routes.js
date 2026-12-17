import { Router } from "express";
import { z } from "zod";
import Application from "../../models/Application.js";
import Candidate from "../../models/Candidate.js";
import Job from "../../models/Job.js";
import Notification from "../../models/Notification.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate, notFound } from "../../utils/http.js";

const router = Router();
const createSchema = z.object({
  job: z.string().regex(/^[a-f\d]{24}$/i),
  candidate: z.string().regex(/^[a-f\d]{24}$/i),
  coverLetter: z.string().trim().max(5000).optional()
}).strict();
const statusSchema = z.object({
  status: z.enum(["reviewing", "shortlisted", "rejected", "hired"]),
  employerNote: z.string().trim().max(2000).optional()
}).strict();

router.post("/", asyncHandler(async (req, res) => {
  const data = validate(createSchema, req.body);
  const [job, candidate] = await Promise.all([
    Job.findById(data.job),
    Candidate.findById(data.candidate)
  ]);
  if (!job) throw notFound("Job not found");
  if (!candidate) throw notFound("Candidate not found");
  if (job.status !== "published" || (job.expiresAt && job.expiresAt <= new Date())) {
    const error = new Error("This job is not accepting applications");
    error.statusCode = 409;
    error.code = "JOB_NOT_OPEN";
    throw error;
  }
  const application = await Application.create({
    job: job._id,
    candidate: candidate._id,
    resume: candidate.resume,
    coverLetter: data.coverLetter
  });
  await Notification.create({
    recipientType: "employer",
    recipient: job.employer,
    type: "new_application",
    message: `${candidate.fullName} applied for ${job.title}`,
    relatedJob: job._id,
    relatedApplication: application._id
  });
  res.status(201).json({ success: true, data: application });
}));

router.get("/", asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.job) filter.job = req.query.job;
  if (req.query.candidate) filter.candidate = req.query.candidate;
  if (req.query.status) filter.status = req.query.status;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const [items, total] = await Promise.all([
    Application.find(filter).populate("job", "title location employer").populate("candidate", "fullName email location").populate("resume", "originalName size").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Application.countDocuments(filter)
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate("job").populate("candidate", "fullName email phone location skills").populate("resume", "originalName size");
  if (!application) throw notFound("Application not found");
  res.json({ success: true, data: application });
}));

router.patch("/:id/status", asyncHandler(async (req, res) => {
  const data = validate(statusSchema, req.body);
  const application = await Application.findById(req.params.id).populate("job", "title");
  if (!application) throw notFound("Application not found");
  if (application.status === data.status) {
    const error = new Error("Application already has this status");
    error.statusCode = 409;
    error.code = "APPLICATION_STATUS_UNCHANGED";
    throw error;
  }
  if (["withdrawn", "rejected", "hired"].includes(application.status)) {
    const error = new Error("This application is already in a terminal status");
    error.statusCode = 409;
    error.code = "APPLICATION_STATUS_FINAL";
    throw error;
  }
  application.status = data.status;
  if (data.employerNote !== undefined) application.employerNote = data.employerNote;
  await application.save();
  await Notification.create({
    recipientType: "candidate",
    recipient: application.candidate,
    type: "application_status_changed",
    message: `Your application for ${application.job.title} is now ${data.status}`,
    relatedJob: application.job._id,
    relatedApplication: application._id
  });
  res.json({ success: true, data: application });
}));

router.patch("/:id/withdraw", asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw notFound("Application not found");
  if (["withdrawn", "rejected", "hired"].includes(application.status)) {
    const error = new Error("This application cannot be withdrawn");
    error.statusCode = 409;
    throw error;
  }
  application.status = "withdrawn";
  await application.save();
  const job = await Job.findById(application.job).select("title employer");
  if (job) {
    await Notification.create({
      recipientType: "employer",
      recipient: job.employer,
      type: "application_status_changed",
      message: "A candidate withdrew an application for " + job.title,
      relatedJob: job._id,
      relatedApplication: application._id
    });
  }
  res.json({ success: true, data: application });
}));

export default router;
