import * as service from "./url.service.js";
export async function create(req, res, next) {
  try { const data = await service.createShortUrl(req.validated.body); res.status(201).json({ success: true, data }); } catch (error) { next(error); }
}
export async function stats(req, res, next) {
  try { const data = await service.getUrlStats(req.params.code); res.json({ success: true, data }); } catch (error) { next(error); }
}
