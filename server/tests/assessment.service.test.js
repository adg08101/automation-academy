import { describe, expect, it } from "vitest";
import { validateAssessmentSubmission } from "../services/assessment.service.js";

describe("Assessment Scoring", () => {
  const assessment = {
    unitId: "x-01",
    passingScore: 80,
    questions: [
      {
        id: "q1",
        type: "single-choice",
        correctAnswers: ["a"],
        explanation: "A",
      },
      {
        id: "q2",
        type: "multiple-choice",
        correctAnswers: ["a", "c"],
        explanation: "A+C",
      },
      {
        id: "q3",
        type: "fill-blank",
        acceptedAnswers: ["pending"],
        normalization: { trim: true, lowercase: true },
        explanation: "pending",
      },
      {
        id: "q4",
        type: "execution-order",
        correctSequence: ["one", "two"],
        explanation: "one->two",
      },
    ],
  };

  it("scores mixed question types correctly", () => {
    const result = validateAssessmentSubmission(assessment, {
      answers: [
        { questionId: "q1", selectedAnswers: ["a"] },
        { questionId: "q2", selectedAnswers: ["c", "a"] },
        { questionId: "q3", selectedAnswers: [" Pending "] },
        { questionId: "q4", selectedAnswers: ["one", "two"] },
      ],
    });

    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
  });

  it("counts unanswered questions as incorrect", () => {
    const result = validateAssessmentSubmission(assessment, {
      answers: [{ questionId: "q1", selectedAnswers: ["a"] }],
    });

    expect(result.totalQuestions).toBe(4);
    expect(result.correctAnswers).toBe(1);
    expect(result.incorrectAnswers).toBe(3);
    expect(result.passed).toBe(false);
  });
});
