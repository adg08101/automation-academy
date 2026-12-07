import { existsSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  getModules,
  getUnit,
  getUnitAssessment,
  refreshCurriculumIndex,
} from "../services/curriculum.service.js";

describe("Curriculum Discovery", () => {
  beforeAll(async () => {
    await refreshCurriculumIndex();
  });

  it("discovers modules and units", async () => {
    const modules = await getModules();
    expect(modules.length).toBeGreaterThan(0);

    const asyncModule = modules.find(
      (module) => module.id === "03-asynchronous-programming",
    );
    expect(asyncModule).toBeDefined();
    expect(asyncModule.units.length).toBeGreaterThan(0);
  });

  it("returns published cypress unit metadata", async () => {
    const unit = await getUnit("04-01");
    expect(unit.title).toContain("Cypress Fundamentals");
    expect(unit.status).toBe("published");
  });

  it("loads assessment with questions", async () => {
    const assessment = await getUnitAssessment("04-01");
    expect(Array.isArray(assessment.questions)).toBe(true);
    expect(assessment.questions.length).toBeGreaterThanOrEqual(5);
  });

  it("includes the Spark unit under database testing", async () => {
    const unit = await getUnit("09-01");
    expect(unit.moduleId).toBe("09-database-testing");
    expect(unit.title).toContain("Spark Advanced Functions");
    expect(unit.status).toBe("published");
  });

  it("keeps Spark notebook in the database testing module", () => {
    const notebookPath = path.resolve(
      process.cwd(),
      "curriculum",
      "09-database-testing",
      "notebooks",
      "3.+Fundamentos+de+Spark_Funciones+avanzadas.ipynb",
    );

    expect(existsSync(notebookPath)).toBe(true);
  });
});
