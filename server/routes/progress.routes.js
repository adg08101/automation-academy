import { Router } from "express";
import { validateProgressPayload } from "../middleware/validation.js";
import { readProgress, writeProgress } from "../services/progress.service.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const progress = await readProgress();
    res.json(progress);
  } catch (error) {
    next(error);
  }
});

router.put("/", validateProgressPayload, async (req, res, next) => {
  try {
    const progress = await writeProgress(req.body);
    res.json(progress);
  } catch (error) {
    next(error);
  }
});

export default router;
