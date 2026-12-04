import { Router } from "express";
import { validateIdParam } from "../middleware/validation.js";
import { getUnitExercises } from "../services/curriculum.service.js";

const router = Router();

router.get(
  "/units/:unitId/exercises",
  validateIdParam("unitId"),
  async (req, res, next) => {
    try {
      const exercises = await getUnitExercises(req.params.unitId);
      res.json(exercises);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
