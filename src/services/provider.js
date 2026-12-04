import { apiClient } from "./api.js";

async function loadStaticManifest() {
  const response = await fetch("/curriculum/manifest.json");
  if (!response.ok) {
    throw new Error("Unable to load static curriculum manifest");
  }
  return response.json();
}

function findUnitInManifest(manifest, unitId) {
  for (const module of manifest.modules) {
    const unit = module.units.find((item) => item.id === unitId);
    if (unit) {
      return { module, unit };
    }
  }
  return null;
}

export function createContentProvider() {
  const staticMode =
    new URLSearchParams(window.location.search).get("mode") === "static";

  return {
    mode: staticMode ? "static" : "server",
    async getModules() {
      if (staticMode) {
        const manifest = await loadStaticManifest();
        return { modules: manifest.modules, stats: manifest.stats };
      }
      return apiClient.getModules();
    },
    async getUnitBundle(unitId) {
      if (!staticMode) {
        const [
          unit,
          lesson,
          examples,
          exercises,
          assessment,
          checklist,
          interview,
        ] = await Promise.all([
          apiClient.getUnit(unitId),
          apiClient.getLesson(unitId),
          apiClient.getExamples(unitId),
          apiClient.getExercises(unitId),
          apiClient.getAssessment(unitId).catch(() => null),
          apiClient.getChecklist(unitId).catch(() => null),
          apiClient.getInterview(unitId).catch(() => null),
        ]);

        return {
          unit,
          lesson: lesson.lesson,
          examples: examples.examples,
          exercises: exercises.exercises,
          assessment,
          checklist,
          interview,
        };
      }

      const manifest = await loadStaticManifest();
      const found = findUnitInManifest(manifest, unitId);
      if (!found) throw new Error("Unit not found in static manifest");

      const lessonText = found.unit.paths.lesson
        ? await fetch(`/curriculum/${found.unit.paths.root}/lesson.md`).then(
            (res) => res.text(),
          )
        : "";
      const exerciseText = found.unit.paths.exercises
        ? await fetch(
            `/curriculum/${found.unit.paths.root}/exercises/exercise.md`,
          ).then((res) => res.text())
        : "";
      const assessment = found.unit.paths.assessment
        ? await fetch(
            `/curriculum/${found.unit.paths.root}/assessment/questions.json`,
          ).then((res) => res.json())
        : null;
      const checklist = found.unit.paths.checklist
        ? await fetch(
            `/curriculum/${found.unit.paths.root}/checklist.json`,
          ).then((res) => res.json())
        : null;
      const interview = found.unit.paths.interview
        ? await fetch(`/curriculum/${found.unit.paths.root}/interview.md`).then(
            (res) => res.text(),
          )
        : null;

      const examples = [];

      return {
        unit: found.unit,
        lesson: lessonText,
        examples,
        exercises: exerciseText
          ? [{ id: `${unitId}-exercise`, markdown: exerciseText }]
          : [],
        assessment,
        checklist,
        interview: interview ? { unitId, interview } : null,
      };
    },
    async validateAssessment(unitId, answers, assessment) {
      if (!staticMode) {
        return apiClient.validateAssessment(unitId, answers);
      }

      const totalQuestions = assessment.questions.length;
      let correctAnswers = 0;
      const results = assessment.questions.map((question) => {
        const selected =
          answers.find((item) => item.questionId === question.id)
            ?.selectedAnswers || [];
        let correct = false;

        if (question.type === "fill-blank") {
          const normalized = String(selected[0] || "")
            .trim()
            .toLowerCase();
          correct = (question.acceptedAnswers || []).some(
            (value) => normalized === String(value).trim().toLowerCase(),
          );
        } else if (question.type === "execution-order") {
          correct =
            JSON.stringify(selected) ===
            JSON.stringify(question.correctSequence || []);
        } else {
          const left = [...selected].sort();
          const right = [...(question.correctAnswers || [])].sort();
          correct =
            left.length === right.length &&
            left.every((item, index) => item === right[index]);
        }

        if (correct) correctAnswers += 1;

        return {
          questionId: question.id,
          correct,
          explanation: question.explanation || "",
        };
      });

      const score = Math.round((correctAnswers / totalQuestions) * 100);

      return {
        unitId,
        totalQuestions,
        correctAnswers,
        incorrectAnswers: totalQuestions - correctAnswers,
        score,
        passingScore: assessment.passingScore || 80,
        passed: score >= (assessment.passingScore || 80),
        results,
      };
    },
  };
}
