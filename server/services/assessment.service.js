import { HttpError } from "../utils/http-error.js";

function normalizeText(input, normalization = {}) {
  let value = String(input ?? "");
  if (normalization.trim) value = value.trim();
  if (normalization.lowercase) value = value.toLowerCase();
  return value;
}

function arrayEqualsUnordered(left, right) {
  if (left.length !== right.length) return false;
  const leftSorted = [...left].sort();
  const rightSorted = [...right].sort();
  return leftSorted.every((item, index) => item === rightSorted[index]);
}

export function sanitizeAssessment(assessment) {
  return {
    unitId: assessment.unitId,
    passingScore: assessment.passingScore ?? 80,
    questions: assessment.questions.map((question) => {
      const clone = { ...question };
      delete clone.correctAnswers;
      delete clone.acceptedAnswers;
      delete clone.correctSequence;
      delete clone.explanation;
      return clone;
    }),
  };
}

export function validateAssessmentSubmission(assessment, submission) {
  const questionsById = new Map(
    assessment.questions.map((question) => [question.id, question]),
  );
  const submittedMap = new Map();

  for (const answer of submission.answers) {
    if (submittedMap.has(answer.questionId)) {
      throw new HttpError(
        400,
        `Duplicate answer for question ${answer.questionId}`,
      );
    }
    if (!questionsById.has(answer.questionId)) {
      throw new HttpError(400, `Unknown questionId: ${answer.questionId}`);
    }
    submittedMap.set(answer.questionId, answer.selectedAnswers);
  }

  let correctAnswers = 0;
  const results = [];

  for (const question of assessment.questions) {
    const selectedAnswers = submittedMap.get(question.id) ?? [];
    let correct = false;

    if (question.type === "fill-blank") {
      const rawValue = selectedAnswers[0] ?? "";
      const normalized = normalizeText(rawValue, question.normalization);
      correct = (question.acceptedAnswers || []).some(
        (candidate) =>
          normalized === normalizeText(candidate, question.normalization),
      );
    } else if (question.type === "execution-order") {
      correct =
        Array.isArray(question.correctSequence) &&
        selectedAnswers.length === question.correctSequence.length &&
        selectedAnswers.every(
          (item, index) => item === question.correctSequence[index],
        );
    } else {
      correct = arrayEqualsUnordered(
        selectedAnswers,
        question.correctAnswers || [],
      );
    }

    if (correct) correctAnswers += 1;

    results.push({
      questionId: question.id,
      correct,
      explanation: question.explanation || "",
      selectedAnswers,
    });
  }

  const totalQuestions = assessment.questions.length;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const score =
    totalQuestions === 0
      ? 0
      : Math.round((correctAnswers / totalQuestions) * 100);
  const passingScore = assessment.passingScore ?? 80;

  return {
    unitId: assessment.unitId,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    score,
    passingScore,
    passed: score >= passingScore,
    results,
  };
}
