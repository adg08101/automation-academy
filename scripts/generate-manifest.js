import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { refreshCurriculumIndex } from "../server/services/curriculum.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const manifestPath = path.resolve(__dirname, "../curriculum/manifest.json");

async function run() {
  const index = await refreshCurriculumIndex();
  await mkdir(path.dirname(manifestPath), { recursive: true });
  await writeFile(manifestPath, JSON.stringify(index, null, 2), "utf8");
  console.log(`Manifest generated at ${manifestPath}`);
  console.log(
    `Modules: ${index.stats.moduleCount}, Units: ${index.stats.unitCount}, Questions: ${index.stats.assessmentQuestionCount}`,
  );
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
