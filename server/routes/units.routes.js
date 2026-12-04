import { Router } from "express";
import { validateIdParam } from "../middleware/validation.js";
import {
  getUnit,
  getUnitAssessment,
  getUnitChecklist,
  getUnitExamples,
  getUnitExercises,
  getUnitInterview,
  getUnitLesson,
} from "../services/curriculum.service.js";

const router = Router();

router.get("/:unitId", validateIdParam("unitId"), async (req, res, next) => {
  try {
    const unit = await getUnit(req.params.unitId);
    res.json(unit);
  } catch (error) {
    next(error);
  }
});

router.get(
  "/:unitId/lesson",
  validateIdParam("unitId"),
  async (req, res, next) => {
    try {
      const payload = await getUnitLesson(req.params.unitId);
      res.json(payload);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:unitId/examples",
  validateIdParam("unitId"),
  async (req, res, next) => {
    try {
      const payload = await getUnitExamples(req.params.unitId);
      res.json(payload);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:unitId/exercises",
  validateIdParam("unitId"),
  async (req, res, next) => {
    try {
      const payload = await getUnitExercises(req.params.unitId);
      res.json(payload);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:unitId/assessment",
  validateIdParam("unitId"),
  async (req, res, next) => {
    try {
      const payload = await getUnitAssessment(req.params.unitId);
      res.json(payload);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:unitId/checklist",
  validateIdParam("unitId"),
  async (req, res, next) => {
    try {
      const payload = await getUnitChecklist(req.params.unitId);
      res.json(payload);
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/:unitId/interview",
  validateIdParam("unitId"),
  async (req, res, next) => {
    try {
      const payload = await getUnitInterview(req.params.unitId);
      res.json(payload);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
