const STORAGE_KEY = "qa-academy-progress-v1";

const defaultState = {
  version: 1,
  startedUnits: [],
  completedLessons: [],
  completedExercises: [],
  assessmentResults: {},
  bestScores: {},
  attempts: {},
  completedChecklists: {},
  lastVisitedUnit: null,
};

export function readProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return { ...defaultState };
    }
    return { ...defaultState, ...parsed };
  } catch {
    return { ...defaultState };
  }
}

export function writeProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function markLessonCompleted(progress, unitId) {
  const next = structuredClone(progress);
  if (!next.completedLessons.includes(unitId))
    next.completedLessons.push(unitId);
  if (!next.startedUnits.includes(unitId)) next.startedUnits.push(unitId);
  next.lastVisitedUnit = unitId;
  writeProgress(next);
  return next;
}

export function saveAssessment(progress, unitId, result) {
  const next = structuredClone(progress);
  const previousBest = next.bestScores[unitId] || 0;
  const attempts = next.attempts[unitId] || [];
  attempts.push({
    score: result.score,
    passed: result.passed,
    at: new Date().toISOString(),
  });

  next.assessmentResults[unitId] = result;
  next.bestScores[unitId] = Math.max(previousBest, result.score);
  next.attempts[unitId] = attempts;

  if (result.passed && !next.completedExercises.includes(unitId)) {
    next.completedExercises.push(unitId);
  }

  writeProgress(next);
  return next;
}

export function exportProgress(progress) {
  return JSON.stringify(progress, null, 2);
}

export function importProgress(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
    throw new Error("Invalid progress format");
  }
  writeProgress(parsed);
  return parsed;
}
