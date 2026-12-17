import { Router } from "express";
import Notification from "../../models/Notification.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { notFound } from "../../utils/http.js";

const router = Router();

router.get("/", asyncHandler(async (req, res) => {
  const { recipientType, recipient, unread } = req.query;
  if (!["employer", "candidate"].includes(recipientType) || !recipient || !/^[a-f\d]{24}$/i.test(String(recipient))) {
    const error = new Error("recipientType (employer or candidate) and a valid recipient ID are required");
    error.statusCode = 400;
    throw error;
  }
  const filter = { recipientType, recipient };
  if (unread === "true") filter.readAt = null;
  const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, data: notifications });
}));

router.patch("/:id/read", asyncHandler(async (req, res) => {
  const notification = await Notification.findByIdAndUpdate(req.params.id, { readAt: new Date() }, { new: true });
  if (!notification) throw notFound("Notification not found");
  res.json({ success: true, data: notification });
}));

router.patch("/read-all", asyncHandler(async (req, res) => {
  const { recipientType, recipient } = req.body;
  if (!["employer", "candidate"].includes(recipientType) || !/^[a-f\d]{24}$/i.test(String(recipient || ""))) {
    const error = new Error("recipientType and a valid recipient ID are required");
    error.statusCode = 400;
    throw error;
  }
  const result = await Notification.updateMany({ recipientType, recipient, readAt: null }, { $set: { readAt: new Date() } });
  res.json({ success: true, data: { modifiedCount: result.modifiedCount } });
}));

export default router;
