import { beforeEach, describe, expect, it } from "vitest";
import {
  importProgress,
  markLessonCompleted,
  readProgress,
  saveAssessment,
} from "../src/services/progress.js";

class MemoryStorage {
  constructor() {
    this.data = new Map();
  }
  getItem(key) {
    return this.data.get(key) ?? null;
  }
  setItem(key, value) {
    this.data.set(key, String(value));
  }
  clear() {
    this.data.clear();
  }
}

beforeEach(() => {
  globalThis.localStorage = new MemoryStorage();
});

describe("Progress service", () => {
  it("tracks lesson completion", () => {
    const progress = readProgress();
    const updated = markLessonCompleted(progress, "04-01");

    expect(updated.startedUnits).toContain("04-01");
    expect(updated.completedLessons).toContain("04-01");
  });

  it("stores best assessment score and attempts", () => {
    let progress = readProgress();
    progress = saveAssessment(progress, "04-01", { score: 60, passed: false });
    progress = saveAssessment(progress, "04-01", { score: 90, passed: true });

    expect(progress.bestScores["04-01"]).toBe(90);
    expect(progress.attempts["04-01"].length).toBe(2);
  });

  it("rejects invalid import payload", () => {
    expect(() => importProgress('{"foo":true}')).toThrow();
  });
});
