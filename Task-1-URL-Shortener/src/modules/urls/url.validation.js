import { z } from "zod";

export const createUrlSchema = z.object({
  body: z.object({
    url: z.string().trim().url().max(2048)
  }).strict()
});
