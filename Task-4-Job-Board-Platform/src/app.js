import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import employerRoutes from "./modules/employers/employer.routes.js";
import candidateRoutes from "./modules/candidates/candidate.routes.js";
import jobRoutes from "./modules/jobs/job.routes.js";
import resumeRoutes from "./modules/resumes/resume.routes.js";
import applicationRoutes from "./modules/applications/application.routes.js";
import notificationRoutes from "./modules/notifications/notification.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import { errorHandler } from "./utils/http.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "30kb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/health", (req, res) => res.json({ success: true, data: { status: "ok" } }));
app.use("/api/v1/employers", employerRoutes);
app.use("/api/v1/candidates", candidateRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/resumes", resumeRoutes);
app.use("/api/v1/applications", applicationRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/admin", adminRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
app.use(errorHandler);

export default app;
