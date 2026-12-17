import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  recipientType: { type: String, enum: ["employer", "candidate"], required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, required: true },
  type: { type: String, enum: ["new_application", "application_status_changed"], required: true },
  message: { type: String, required: true, maxlength: 500 },
  relatedJob: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
  relatedApplication: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
  readAt: { type: Date, default: null }
}, { timestamps: true });

notificationSchema.index({ recipientType: 1, recipient: 1, createdAt: -1 });
export default mongoose.model("Notification", notificationSchema);
