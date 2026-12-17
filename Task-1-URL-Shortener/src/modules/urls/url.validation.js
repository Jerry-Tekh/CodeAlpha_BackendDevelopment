import { z } from "zod";
export const createUrlSchema = z.object({
  body: z.object({
    url: z.string().trim().url().max(2048),
    customCode: z.string().trim().min(4).max(20).regex(/^[a-zA-Z0-9_-]+$/).optional(),
    expiresAt: z.string().datetime().optional()
  })
});
