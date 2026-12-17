import mongoose from "mongoose";

const employerSchema = new mongoose.Schema({
  companyName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  contactName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { type: String, trim: true, maxlength: 30 },
  website: { type: String, trim: true, maxlength: 300 },
  description: { type: String, trim: true, maxlength: 2000 },
  location: { type: String, trim: true, maxlength: 150 }
}, { timestamps: true });

employerSchema.index({ email: 1 }, { unique: true });
export default mongoose.model("Employer", employerSchema);
