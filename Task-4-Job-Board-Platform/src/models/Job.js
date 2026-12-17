import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  employer: { type: mongoose.Schema.Types.ObjectId, ref: "Employer", required: true },
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
  description: { type: String, required: true, trim: true, minlength: 30, maxlength: 10000 },
  requirements: [{ type: String, trim: true, maxlength: 300 }],
  location: { type: String, required: true, trim: true, maxlength: 150 },
  employmentType: { type: String, enum: ["full-time", "part-time", "contract", "internship", "temporary"], required: true },
  workplaceType: { type: String, enum: ["onsite", "remote", "hybrid"], default: "onsite" },
  salaryMin: { type: Number, min: 0 },
  salaryMax: { type: Number, min: 0 },
  currency: { type: String, trim: true, uppercase: true, default: "NGN", maxlength: 3 },
  status: { type: String, enum: ["draft", "published", "closed"], default: "published" },
  expiresAt: { type: Date }
}, { timestamps: true });

jobSchema.index({ title: "text", description: "text", location: "text" });
jobSchema.index({ status: 1, employmentType: 1, workplaceType: 1, createdAt: -1 });
export default mongoose.model("Job", jobSchema);
