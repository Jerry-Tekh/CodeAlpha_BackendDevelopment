import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4001),
  MONGODB_URI: z.string().min(1),
  BASE_URL: z.string().url().default("http://localhost:4001"),
  SHORT_CODE_LENGTH: z.coerce.number().int().min(5).max(12).default(7)
});
export const env = schema.parse(process.env);
