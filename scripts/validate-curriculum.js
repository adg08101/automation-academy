import { refreshCurriculumIndex } from "../server/services/curriculum.service.js";

async function run() {
  const index = await refreshCurriculumIndex();

  const duplicateUnitIds = new Set();
  const seenUnitIds = new Set();

  for (const module of index.modules) {
    for (const unit of module.units) {
      if (seenUnitIds.has(unit.id)) {
        duplicateUnitIds.add(unit.id);
      }
      seenUnitIds.add(unit.id);
    }
  }

  if (duplicateUnitIds.size > 0) {
    throw new Error(
      `Duplicate unit ids found: ${Array.from(duplicateUnitIds).join(", ")}`,
    );
  }

  for (const module of index.modules) {
    for (const unit of module.units) {
      if (!unit.id || !unit.title || typeof unit.order !== "number") {
        throw new Error(`Invalid metadata for unit in module ${module.id}`);
      }
    }
  }

  console.log("Curriculum validation successful");
  console.log(JSON.stringify(index.stats, null, 2));
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
