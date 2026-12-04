import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { resolveFromRoot, serverConfig } from "../config/server.config.js";

const progressFile = resolveFromRoot("server", "data", "progress.json");
const schemaVersion = 1;
let writeQueue = Promise.resolve();

function defaultProgress() {
  return {
    version: schemaVersion,
    startedUnits: [],
    completedLessons: [],
    completedExercises: [],
    assessmentResults: {},
    bestScores: {},
    attempts: {},
    completedChecklists: {},
    lastVisitedUnit: null,
    updatedAt: new Date().toISOString(),
  };
}

export function validateProgress(progress) {
  if (!progress || typeof progress !== "object") return false;
  if (typeof progress.version !== "number") return false;
  return true;
}

export async function readProgress() {
  if (serverConfig.progressStorage !== "local") {
    return defaultProgress();
  }

  try {
    const content = await readFile(progressFile, "utf8");
    const parsed = JSON.parse(content);
    if (!validateProgress(parsed)) return defaultProgress();
    return parsed;
  } catch {
    return defaultProgress();
  }
}

export async function writeProgress(progress) {
  if (serverConfig.progressStorage !== "local") {
    return defaultProgress();
  }

  if (!validateProgress(progress)) {
    throw new Error("Invalid progress payload");
  }

  const payload = {
    ...progress,
    version: schemaVersion,
    updatedAt: new Date().toISOString(),
  };

  const dir = path.dirname(progressFile);
  await mkdir(dir, { recursive: true });

  writeQueue = writeQueue.then(async () => {
    const tempFile = `${progressFile}.tmp`;
    await writeFile(tempFile, JSON.stringify(payload, null, 2), "utf8");
    await rename(tempFile, progressFile);
  });

  await writeQueue;
  return payload;
}
