import { HttpError } from "../utils/http-error.js";

const ID_PATTERN = /^[a-z0-9-]+$/i;

export function validateIdParam(paramName) {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!value || !ID_PATTERN.test(value)) {
      return next(new HttpError(400, `Invalid ${paramName}`));
    }
    next();
  };
}

export function validateAssessmentSubmission(req, res, next) {
  const { answers } = req.body || {};
  if (!Array.isArray(answers)) {
    return next(new HttpError(400, "answers must be an array"));
  }

  for (const answer of answers) {
    if (!answer?.questionId || !Array.isArray(answer.selectedAnswers)) {
      return next(
        new HttpError(
          400,
          "Each answer requires questionId and selectedAnswers[]",
        ),
      );
    }
  }

  next();
}

export function validateProgressPayload(req, res, next) {
  const data = req.body;
  if (!data || typeof data !== "object") {
    return next(new HttpError(400, "Progress payload must be an object"));
  }
  if (typeof data.version !== "number") {
    return next(
      new HttpError(400, "Progress payload must include numeric version"),
    );
  }
  next();
}
