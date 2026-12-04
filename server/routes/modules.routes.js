import { Router } from "express";
import { getModule, getModules } from "../services/curriculum.service.js";
import { validateIdParam } from "../middleware/validation.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const modules = await getModules();
    res.json({ modules });
  } catch (error) {
    next(error);
  }
});

router.get(
  "/:moduleId",
  validateIdParam("moduleId"),
  async (req, res, next) => {
    try {
      const module = await getModule(req.params.moduleId);
      res.json(module);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:moduleId/units",
  validateIdParam("moduleId"),
  async (req, res, next) => {
    try {
      const module = await getModule(req.params.moduleId);
      res.json({ moduleId: module.id, units: module.units || [] });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
