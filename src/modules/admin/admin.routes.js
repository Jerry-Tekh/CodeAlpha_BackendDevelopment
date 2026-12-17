import { Router } from "express";
import Employer from "../../models/Employer.js";
import Candidate from "../../models/Candidate.js";
import Job from "../../models/Job.js";
import Application from "../../models/Application.js";
import Notification from "../../models/Notification.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { notFound } from "../../utils/http.js";

const router = Router();

// Reporting overview: counts and application status breakdown.
router.get("/reports/overview", asyncHandler(async (req, res) => {
  const [employers, candidates, jobs, applications, notifications, jobsByStatus, applicationsByStatus, recentApplications] = await Promise.all([
    Employer.countDocuments(),
    Candidate.countDocuments(),
    Job.countDocuments(),
    Application.countDocuments(),
    Notification.countDocuments(),
    Job.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Application.find().populate("job", "title").populate("candidate", "fullName").sort({ createdAt: -1 }).limit(10)
  ]);
  res.json({ success: true, data: {
    totals: { employers, candidates, jobs, applications, notifications },
    jobsByStatus,
    applicationsByStatus,
    recentApplications
  } });
}));

router.get("/reports/jobs", asyncHandler(async (req, res) => {
  const results = await Job.aggregate([
    { $lookup: { from: "applications", localField: "_id", foreignField: "job", as: "applications" } },
    { $project: { title: 1, status: 1, createdAt: 1, applicationCount: { $size: "$applications" } } },
    { $sort: { applicationCount: -1, createdAt: -1 } },
    { $limit: 100 }
  ]);
  res.json({ success: true, data: results });
}));

router.get("/employers", asyncHandler(async (req, res) => {
  const items = await Employer.find().sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, data: items });
}));

router.get("/candidates", asyncHandler(async (req, res) => {
  const items = await Candidate.find().populate("resume", "originalName size").sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, data: items });
}));

router.get("/jobs", asyncHandler(async (req, res) => {
  const items = await Job.find().populate("employer", "companyName email").sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, data: items });
}));

router.patch("/jobs/:id/status", asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!["draft", "published", "closed"].includes(status)) {
    const error = new Error("status must be draft, published or closed");
    error.statusCode = 400;
    throw error;
  }
  const job = await Job.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!job) throw notFound("Job not found");
  res.json({ success: true, data: job });
}));

router.get("/applications", asyncHandler(async (req, res) => {
  const items = await Application.find().populate("job", "title").populate("candidate", "fullName email").sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, data: items });
}));

router.delete("/applications/:id", asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw notFound("Application not found");
  await Notification.deleteMany({ relatedApplication: application._id });
  res.json({ success: true, message: "Application and related notifications deleted" });
}));

export default router;
