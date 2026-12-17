import { nanoid } from "nanoid";
import { Url } from "./url.model.js";
import { AppError } from "../../shared/errors/AppError.js";
import { env } from "../../config/env.js";
export async function createShortUrl({ url, customCode, expiresAt }) {
  let shortCode = customCode;
  if (shortCode) {
    if (await Url.exists({ shortCode })) throw new AppError("That custom short code is already in use.", 409, "SHORT_CODE_TAKEN");
  } else {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const candidate = nanoid(env.SHORT_CODE_LENGTH);
      if (!(await Url.exists({ shortCode: candidate }))) { shortCode = candidate; break; }
    }
    if (!shortCode) throw new AppError("Could not allocate a short code. Please retry.", 503, "CODE_ALLOCATION_FAILED");
  }
  const record = await Url.create({ originalUrl: url, shortCode, expiresAt: expiresAt ? new Date(expiresAt) : null });
  return { id: record.id, originalUrl: record.originalUrl, shortCode, shortUrl: `${env.BASE_URL}/${shortCode}`, expiresAt: record.expiresAt, createdAt: record.createdAt };
}
export async function getUrlStats(shortCode) {
  const record = await Url.findOne({ shortCode }).lean();
  if (!record) throw new AppError("Short URL was not found.", 404, "URL_NOT_FOUND");
  return { originalUrl: record.originalUrl, shortCode, clickCount: record.clickCount, createdAt: record.createdAt, lastClickedAt: record.lastClickedAt, expiresAt: record.expiresAt };
}
export async function resolveShortCode(shortCode) {
  const record = await Url.findOne({ shortCode });
  if (!record || (record.expiresAt && record.expiresAt <= new Date())) throw new AppError("Short URL was not found or has expired.", 404, "URL_NOT_FOUND");
  record.clickCount += 1; record.lastClickedAt = new Date(); await record.save();
  return record.originalUrl;
}
