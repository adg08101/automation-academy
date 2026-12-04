import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { resolveFromRoot, serverConfig } from "../config/server.config.js";
import { HttpError } from "../utils/http-error.js";

const curriculumRoot = resolveFromRoot(serverConfig.curriculumPath);

const indexState = {
  loadedAt: null,
  modules: [],
  modulesById: new Map(),
  unitsById: new Map(),
  stats: {
    moduleCount: 0,
    unitCount: 0,
    publishedUnitCount: 0,
    upcomingUnitCount: 0,
    exerciseCount: 0,
    assessmentQuestionCount: 0,
  },
};

function titleFromSlug(slug) {
  return slug
    .replace(/^\d+-/, "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

async function readJsonIfExists(filePath) {
  try {
    const content = await readFile(filePath, "utf8");
    return JSON.parse(content);
  } catch {
    return null;
  }
}

async function readTextIfExists(filePath) {
  try {
    return await readFile(filePath, "utf8");
  } catch {
    return null;
  }
}

function assertNoPathTraversal(identifier) {
  if (!/^[a-z0-9-]+$/i.test(identifier)) {
    throw new HttpError(400, "Invalid identifier format");
  }
}

export async function refreshCurriculumIndex() {
  const moduleDirs = await readdir(curriculumRoot, { withFileTypes: true });
  const modules = [];
  const unitsById = new Map();
  const moduleIdSet = new Set();
  const unitIdSet = new Set();

  for (const moduleDir of moduleDirs) {
    if (!moduleDir.isDirectory()) continue;
    const moduleId = moduleDir.name;
    if (moduleId === "manifest.json") continue;

    if (moduleIdSet.has(moduleId)) {
      throw new Error(`Duplicate module id: ${moduleId}`);
    }
    moduleIdSet.add(moduleId);

    const modulePath = path.join(curriculumRoot, moduleId);
    const moduleMeta =
      (await readJsonIfExists(path.join(modulePath, "module.json"))) || {};
    const unitDirs = await readdir(modulePath, { withFileTypes: true });

    const units = [];

    for (const unitDir of unitDirs) {
      if (!unitDir.isDirectory() || !unitDir.name.startsWith("unit-")) continue;
      const unitPath = path.join(modulePath, unitDir.name);
      const metadata = await readJsonIfExists(
        path.join(unitPath, "metadata.json"),
      );
      if (!metadata) continue;

      if (!metadata.id) {
        throw new Error(`Unit missing metadata id in ${unitDir.name}`);
      }
      if (unitIdSet.has(metadata.id)) {
        throw new Error(`Duplicate unit id: ${metadata.id}`);
      }
      unitIdSet.add(metadata.id);

      const lessonPath = path.join(unitPath, "lesson.md");
      const exercisePath = path.join(unitPath, "exercises", "exercise.md");
      const questionsPath = path.join(unitPath, "assessment", "questions.json");
      const interviewPath = path.join(unitPath, "interview.md");
      const checklistPath = path.join(unitPath, "checklist.json");
      const referencesPath = path.join(unitPath, "references.md");

      const assessment = await readJsonIfExists(questionsPath);
      const checklist = await readJsonIfExists(checklistPath);

      const unit = {
        ...metadata,
        slug: unitDir.name,
        moduleId,
        paths: {
          root: path.relative(curriculumRoot, unitPath).replace(/\\/g, "/"),
          lesson: Boolean(await readTextIfExists(lessonPath)),
          exercises: Boolean(await readTextIfExists(exercisePath)),
          assessment: Boolean(assessment),
          interview: Boolean(await readTextIfExists(interviewPath)),
          checklist: Boolean(checklist),
          references: Boolean(await readTextIfExists(referencesPath)),
        },
        assessmentQuestionCount: Array.isArray(assessment?.questions)
          ? assessment.questions.length
          : 0,
      };

      units.push(unit);
      unitsById.set(unit.id, {
        ...unit,
        filePaths: {
          unitPath,
          lessonPath,
          exercisePath,
          questionsPath,
          interviewPath,
          checklistPath,
          referencesPath,
        },
      });
    }

    units.sort((left, right) => (left.order ?? 999) - (right.order ?? 999));

    modules.push({
      id: moduleId,
      order: moduleMeta.order ?? (Number(moduleId.split("-")[0]) || 999),
      title: moduleMeta.title ?? titleFromSlug(moduleId),
      status:
        moduleMeta.status ??
        (units.some((unit) => unit.status === "published")
          ? "published"
          : "upcoming"),
      prerequisites: moduleMeta.prerequisites ?? [],
      unitCount: units.length,
      units,
    });
  }

  modules.sort((left, right) => left.order - right.order);

  const stats = {
    moduleCount: modules.length,
    unitCount: modules.reduce((count, module) => count + module.unitCount, 0),
    publishedUnitCount: modules
      .flatMap((module) => module.units)
      .filter((unit) => unit.status === "published").length,
    upcomingUnitCount: modules
      .flatMap((module) => module.units)
      .filter((unit) => unit.status !== "published").length,
    exerciseCount: modules
      .flatMap((module) => module.units)
      .filter((unit) => unit.paths.exercises).length,
    assessmentQuestionCount: modules
      .flatMap((module) => module.units)
      .reduce((count, unit) => count + unit.assessmentQuestionCount, 0),
  };

  indexState.loadedAt = new Date().toISOString();
  indexState.modules = modules;
  indexState.modulesById = new Map(
    modules.map((module) => [module.id, module]),
  );
  indexState.unitsById = unitsById;
  indexState.stats = stats;

  return {
    loadedAt: indexState.loadedAt,
    stats,
    modules,
  };
}

export async function getCurriculumIndex() {
  if (!indexState.loadedAt) {
    await refreshCurriculumIndex();
  }
  return {
    loadedAt: indexState.loadedAt,
    stats: indexState.stats,
    modules: indexState.modules,
  };
}

export async function getModules() {
  const index = await getCurriculumIndex();
  return index.modules;
}

export async function getModule(moduleId) {
  assertNoPathTraversal(moduleId);
  await getCurriculumIndex();
  const module = indexState.modulesById.get(moduleId);
  if (!module) throw new HttpError(404, `Module not found: ${moduleId}`);
  return module;
}

export async function getUnit(unitId) {
  assertNoPathTraversal(unitId);
  await getCurriculumIndex();
  const unit = indexState.unitsById.get(unitId);
  if (!unit) throw new HttpError(404, `Unit not found: ${unitId}`);
  return unit;
}

export async function getUnitLesson(unitId) {
  const unit = await getUnit(unitId);
  const content = await readTextIfExists(unit.filePaths.lessonPath);
  if (!content) throw new HttpError(404, "Lesson not found for unit");
  return { unitId, lesson: content };
}

export async function getUnitExamples(unitId) {
  const unit = await getUnit(unitId);
  const examplesDir = path.join(unit.filePaths.unitPath, "examples");

  try {
    const entries = await readdir(examplesDir, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const fullPath = path.join(examplesDir, entry.name);
      const content = await readFile(fullPath, "utf8");
      files.push({
        fileName: entry.name,
        language: path.extname(entry.name).slice(1) || "txt",
        content,
      });
    }

    return { unitId, examples: files };
  } catch {
    return { unitId, examples: [] };
  }
}

export async function getUnitExercises(unitId) {
  const unit = await getUnit(unitId);
  const exercise = await readTextIfExists(unit.filePaths.exercisePath);
  if (!exercise) return { unitId, exercises: [] };
  return {
    unitId,
    exercises: [{ id: `${unitId}-exercise`, markdown: exercise }],
  };
}

export async function getUnitAssessment(unitId) {
  const unit = await getUnit(unitId);
  const assessment = await readJsonIfExists(unit.filePaths.questionsPath);
  if (!assessment) throw new HttpError(404, "Assessment not found for unit");
  return assessment;
}

export async function getUnitChecklist(unitId) {
  const unit = await getUnit(unitId);
  const checklist = await readJsonIfExists(unit.filePaths.checklistPath);
  if (!checklist) throw new HttpError(404, "Checklist not found for unit");
  return { unitId, ...checklist };
}

export async function getUnitInterview(unitId) {
  const unit = await getUnit(unitId);
  const interview = await readTextIfExists(unit.filePaths.interviewPath);
  if (!interview)
    throw new HttpError(404, "Interview content not found for unit");
  return { unitId, interview };
}
