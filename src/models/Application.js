import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate", required: true },
  resume: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", default: null },
  coverLetter: { type: String, trim: true, maxlength: 5000 },
  status: { type: String, enum: ["submitted", "reviewing", "shortlisted", "rejected", "hired", "withdrawn"], default: "submitted" },
  employerNote: { type: String, trim: true, maxlength: 2000 }
}, { timestamps: true });

applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });
applicationSchema.index({ candidate: 1, createdAt: -1 });
applicationSchema.index({ job: 1, status: 1 });
export default mongoose.model("Application", applicationSchema);
