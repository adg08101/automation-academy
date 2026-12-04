import "./styles/main.css";
import { createContentProvider } from "./services/provider.js";
import {
  exportProgress,
  importProgress,
  markLessonCompleted,
  readProgress,
  saveAssessment,
} from "./services/progress.js";
import { toHtml } from "./utils/markdown.js";
import { renderAssessment } from "./components/assessment-engine.js";
import { renderAsyncVisualizations } from "./components/async-visualizer.js";

const app = document.querySelector("#app");
const provider = createContentProvider();
let progress = readProgress();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderShell() {
  app.innerHTML = `
    <div class="layout">
      <aside class="sidebar" aria-label="Curriculum Sidebar">
        <h1>QA Automation Academy</h1>
        <p>From QA Fundamentals to Automation Architecture</p>
        <input id="search" type="search" placeholder="Search modules or units" aria-label="Search" />
        <div style="display:flex; gap:0.5rem; margin:0.5rem 0 1rem;">
          <button id="theme-toggle" type="button">Toggle Theme</button>
          <button id="export-progress" type="button">Export Progress</button>
          <button id="import-progress" type="button">Import Progress</button>
        </div>
        <nav id="module-nav"></nav>
      </aside>
      <main class="main" id="main-content" tabindex="-1"></main>
    </div>
  `;

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "application/json";
  fileInput.hidden = true;
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const text = await file.text();
    progress = importProgress(text);
    alert("Progress imported successfully");
  });
  app.appendChild(fileInput);

  document.querySelector("#theme-toggle").addEventListener("click", () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  });

  document.querySelector("#export-progress").addEventListener("click", () => {
    const blob = new Blob([exportProgress(progress)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "qa-academy-progress.json";
    link.click();
    URL.revokeObjectURL(link.href);
  });

  document
    .querySelector("#import-progress")
    .addEventListener("click", () => fileInput.click());
}

async function renderUnit(unitId) {
  const main = document.querySelector("#main-content");
  main.innerHTML = "<p>Loading unit...</p>";

  const bundle = await provider.getUnitBundle(unitId);
  progress = markLessonCompleted(progress, unitId);

  const lessonCard = el("section", "content-card");
  lessonCard.innerHTML = `<h2>${bundle.unit.title}</h2>${toHtml(bundle.lesson)}`;

  const examplesCard = el("section", "content-card");
  examplesCard.innerHTML = "<h3>Examples</h3>";
  if (bundle.examples.length === 0) {
    examplesCard.innerHTML += "<p>No examples available in current mode.</p>";
  } else {
    for (const example of bundle.examples) {
      const block = el("pre");
      block.textContent = example.content;
      const copyButton = el("button", null, `Copy ${example.fileName}`);
      copyButton.addEventListener("click", async () => {
        await navigator.clipboard.writeText(example.content);
      });
      examplesCard.append(copyButton, block);
    }
  }

  const exercisesCard = el("section", "content-card");
  exercisesCard.innerHTML = "<h3>Exercise</h3>";
  exercisesCard.innerHTML += bundle.exercises[0]
    ? toHtml(bundle.exercises[0].markdown)
    : "<p>No exercise available.</p>";

  const assessmentCard = el("section", "content-card");
  assessmentCard.innerHTML = "<h3>Assessment</h3>";
  const assessmentContainer = el("div");

  if (bundle.assessment?.questions?.length) {
    renderAssessment(
      assessmentContainer,
      bundle.assessment,
      async (answers) => {
        const result = await provider.validateAssessment(
          unitId,
          answers,
          bundle.assessment,
        );
        progress = saveAssessment(progress, unitId, result);
        return result;
      },
    );
  } else {
    assessmentContainer.innerHTML =
      "<p>Assessment unavailable for this unit.</p>";
  }

  assessmentCard.appendChild(assessmentContainer);

  const interviewCard = el("section", "content-card");
  interviewCard.innerHTML = "<h3>Interview Preparation</h3>";
  interviewCard.innerHTML += bundle.interview?.interview
    ? toHtml(bundle.interview.interview)
    : "<p>No interview material available.</p>";

  const checklistCard = el("section", "content-card");
  checklistCard.innerHTML = "<h3>Checklist</h3>";
  if (bundle.checklist?.items?.length) {
    const list = el("ul");
    for (const item of bundle.checklist.items) {
      const li = el("li", null, item.text);
      list.appendChild(li);
    }
    checklistCard.appendChild(list);
  } else {
    checklistCard.innerHTML += "<p>No checklist available.</p>";
  }

  const vizCard = el("section", "content-card");
  vizCard.innerHTML = "<h3>Interactive Visualizations</h3>";
  if (bundle.unit.moduleId === "03-asynchronous-programming") {
    const vizContainer = el("div");
    renderAsyncVisualizations(vizContainer);
    vizCard.appendChild(vizContainer);
  } else {
    vizCard.innerHTML +=
      "<p>Visualizations are currently available in asynchronous module units.</p>";
  }

  main.innerHTML = "";
  main.append(
    lessonCard,
    examplesCard,
    exercisesCard,
    assessmentCard,
    interviewCard,
    checklistCard,
    vizCard,
  );
}

function formatStatus(status) {
  return status === "published"
    ? "Published"
    : status === "draft"
      ? "Draft"
      : "Upcoming";
}

async function renderNavigation() {
  const nav = document.querySelector("#module-nav");
  const search = document.querySelector("#search");

  const data = await provider.getModules();
  const modules = data.modules || [];

  const draw = (filterText = "") => {
    nav.innerHTML = "";

    const query = filterText.trim().toLowerCase();

    for (const module of modules) {
      const moduleMatch = module.title.toLowerCase().includes(query);
      const unitMatches = (module.units || []).filter((unit) =>
        unit.title.toLowerCase().includes(query),
      );
      if (query && !moduleMatch && unitMatches.length === 0) continue;

      const section = el("section", "module-item");
      section.innerHTML = `<h3>${module.title}</h3><p>${formatStatus(module.status)}</p>`;

      const units = query ? unitMatches : module.units || [];
      for (const unit of units) {
        const row = el("div", "unit-item");
        row.dataset.status = unit.status;
        const button = el("button", null, `${unit.id} · ${unit.title}`);
        button.disabled = unit.status === "upcoming";
        button.addEventListener("click", () => renderUnit(unit.id));
        row.appendChild(button);
        section.appendChild(row);
      }

      nav.appendChild(section);
    }
  };

  search.addEventListener("input", () => draw(search.value));
  draw();

  const firstPublished = modules
    .flatMap((module) => module.units || [])
    .find((unit) => unit.status === "published");
  if (firstPublished) {
    await renderUnit(progress.lastVisitedUnit || firstPublished.id);
  }
}

async function start() {
  renderShell();
  try {
    await renderNavigation();
  } catch (error) {
    document.querySelector("#main-content").innerHTML =
      `<p>Unable to initialize academy: ${error.message}</p>`;
  }
}

start();
