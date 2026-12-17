import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { type: String, trim: true, maxlength: 30 },
  location: { type: String, trim: true, maxlength: 150 },
  headline: { type: String, trim: true, maxlength: 160 },
  skills: [{ type: String, trim: true, maxlength: 60 }],
  resume: { type: mongoose.Schema.Types.ObjectId, ref: "Resume", default: null }
}, { timestamps: true });

candidateSchema.index({ email: 1 }, { unique: true });
export default mongoose.model("Candidate", candidateSchema);
