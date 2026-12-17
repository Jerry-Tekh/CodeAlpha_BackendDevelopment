import { Router } from "express";
import { resolveShortCode } from "../urls/url.service.js";
const router = Router();
router.get("/:code", async (req, res, next) => {
  try { const destination = await resolveShortCode(req.params.code); res.redirect(302, destination); } catch (error) { next(error); }
});
export default router;
