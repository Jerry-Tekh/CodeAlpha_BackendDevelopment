import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
try {
  await connectDatabase(env.MONGODB_URI);
  const server = app.listen(env.PORT, () => console.log(`URL Shortener running on port ${env.PORT}`));
  const shutdown = async () => { server.close(); const mongoose = await import("mongoose"); await mongoose.default.disconnect(); process.exit(0); };
  process.on("SIGINT", shutdown); process.on("SIGTERM", shutdown);
} catch (error) { console.error("Startup failed:", error); process.exit(1); }
