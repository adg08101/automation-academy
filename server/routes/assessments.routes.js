import { Router } from "express";
import {
  validateAssessmentSubmission,
  validateIdParam,
} from "../middleware/validation.js";
import { getUnitAssessment } from "../services/curriculum.service.js";
import {
  sanitizeAssessment,
  validateAssessmentSubmission as scoreSubmission,
} from "../services/assessment.service.js";

const router = Router();

router.get(
  "/units/:unitId/assessment",
  validateIdParam("unitId"),
  async (req, res, next) => {
    try {
      const assessment = await getUnitAssessment(req.params.unitId);
      res.json(sanitizeAssessment(assessment));
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/units/:unitId/assessment/validate",
  validateIdParam("unitId"),
  validateAssessmentSubmission,
  async (req, res, next) => {
    try {
      const assessment = await getUnitAssessment(req.params.unitId);
      const result = scoreSubmission(assessment, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
