import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import Candidate from "../../models/Candidate.js";
import Resume from "../../models/Resume.js";
import Application from "../../models/Application.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { notFound } from "../../utils/http.js";

const router = Router();
const uploadDir = path.resolve("uploads");
await mkdir(uploadDir, { recursive: true });
const allowedTypes = new Map([
  [".pdf", "application/pdf"],
  [".doc", "application/msword"],
  [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
]);
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: (Number(process.env.MAX_RESUME_SIZE_MB) || 5) * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.get(extension) !== file.mimetype) {
      const error = new Error("Only matching PDF, DOC and DOCX resume files are allowed");
      error.statusCode = 400;
      return cb(error);
    }
    cb(null, true);
  }
});

router.post("/:candidateId", upload.single("resume"), asyncHandler(async (req, res) => {
  if (!req.file) {
    const error = new Error("Resume file is required (form field: resume)");
    error.statusCode = 400;
    throw error;
  }

  if (!/^[a-f\d]{24}$/i.test(req.params.candidateId)) {
    await unlink(req.file.path).catch(() => {});
    const error = new Error("Invalid candidate ID");
    error.statusCode = 400;
    error.code = "INVALID_ID";
    throw error;
  }

  const candidate = await Candidate.findById(req.params.candidateId);
  if (!candidate) {
    await unlink(req.file.path).catch(() => {});
    throw notFound("Candidate not found");
  }

  const previous = candidate.resume ? await Resume.findById(candidate.resume) : null;
  let resume;
  try {
    resume = await Resume.create({
      candidate: candidate._id,
      originalName: path.basename(req.file.originalname).slice(0, 255),
      storedName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.path
    });
    candidate.resume = resume._id;
    await candidate.save();
  } catch (error) {
    if (resume) await Resume.deleteOne({ _id: resume._id }).catch(() => {});
    await unlink(req.file.path).catch(() => {});
    throw error;
  }

  // Keep an older resume if an existing application still references it.
  if (previous && !await Application.exists({ resume: previous._id })) {
    await unlink(previous.path).catch(() => {});
    await previous.deleteOne();
  }

  res.status(201).json({
    success: true,
    data: {
      id: resume._id,
      candidate: candidate._id,
      originalName: resume.originalName,
      mimeType: resume.mimeType,
      size: resume.size,
      uploadedAt: resume.createdAt
    }
  });
}));

router.get("/:resumeId/download", asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.resumeId);
  if (!resume) throw notFound("Resume not found");
  res.download(resume.path, resume.originalName);
}));

router.delete("/:resumeId", asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.resumeId);
  if (!resume) throw notFound("Resume not found");
  if (await Application.exists({ resume: resume._id })) {
    const error = new Error("This resume is attached to an application and cannot be deleted");
    error.statusCode = 409;
    error.code = "RESUME_IN_USE";
    throw error;
  }
  await Candidate.updateOne({ _id: resume.candidate, resume: resume._id }, { $set: { resume: null } });
  await resume.deleteOne();
  await unlink(resume.path).catch(() => {});
  res.json({ success: true, message: "Resume deleted" });
}));

export default router;
