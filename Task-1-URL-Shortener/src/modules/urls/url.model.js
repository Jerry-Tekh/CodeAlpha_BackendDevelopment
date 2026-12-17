import mongoose from "mongoose";
const urlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true, trim: true },
  shortCode: { type: String, required: true, unique: true, index: true },
  clickCount: { type: Number, default: 0, min: 0 },
  lastClickedAt: { type: Date, default: null },
  expiresAt: { type: Date, default: null }
}, { timestamps: true });
urlSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, sparse: true });
export const Url = mongoose.model("Url", urlSchema);
