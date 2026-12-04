function template(title, description) {
  return `
    <section class="viz-card">
      <h4>${title}</h4>
      <p>${description}</p>
      <div class="viz-controls">
        <button data-action="step">Step</button>
        <button data-action="pause">Pause</button>
        <button data-action="reset">Reset</button>
      </div>
      <pre class="viz-state" aria-live="polite"></pre>
    </section>
  `;
}

export function renderAsyncVisualizations(container) {
  container.innerHTML = [
    template(
      "Event Loop",
      "Educational simulation of call stack, microtasks, and macrotasks.",
    ),
    template(
      "Promise State Machine",
      "Track pending, fulfilled, and rejected transitions.",
    ),
    template(
      "Cypress Queue Simulation",
      "Visualize how Cypress schedules commands before execution.",
    ),
    template(
      "Playwright Async Flow",
      "Visualize awaited steps and sequential vs concurrent execution.",
    ),
  ].join("");

  const cards = Array.from(container.querySelectorAll(".viz-card"));

  for (const card of cards) {
    const stateView = card.querySelector(".viz-state");
    const state = {
      step: 0,
      paused: false,
      callStack: ["main()"],
      microtasks: ["promise.then"],
      macrotasks: ["setTimeout callback"],
    };

    const draw = () => {
      stateView.textContent = JSON.stringify(state, null, 2);
    };

    card.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const action = button.dataset.action;

      if (action === "step" && !state.paused) {
        state.step += 1;
        if (state.step === 1) {
          state.callStack = ["main()", "syncTask()"];
        } else if (state.step === 2) {
          state.callStack = ["main()"];
          state.microtasks = ["promise.then", "queueMicrotask"];
        } else if (state.step === 3) {
          state.microtasks = ["queueMicrotask"];
        } else {
          state.macrotasks = [];
        }
      }

      if (action === "pause") {
        state.paused = !state.paused;
      }

      if (action === "reset") {
        state.step = 0;
        state.paused = false;
        state.callStack = ["main()"];
        state.microtasks = ["promise.then"];
        state.macrotasks = ["setTimeout callback"];
      }

      draw();
    });

    draw();
  }
}
