export function renderAssessment(container, assessment, onSubmit) {
  if (!assessment?.questions?.length) {
    container.innerHTML = "<p>No assessment available for this unit.</p>";
    return;
  }

  const form = document.createElement("form");
  form.className = "assessment-form";

  for (const question of assessment.questions) {
    const fieldset = document.createElement("fieldset");
    fieldset.className = "question-card";

    const legend = document.createElement("legend");
    legend.textContent = question.question;
    fieldset.appendChild(legend);

    if (question.type === "fill-blank") {
      const input = document.createElement("input");
      input.type = "text";
      input.name = question.id;
      input.setAttribute("aria-label", question.question);
      fieldset.appendChild(input);
    } else if (question.type === "execution-order") {
      const list = document.createElement("ol");
      list.className = "execution-list";
      const items = [...(question.items || [])];
      for (const item of items) {
        const li = document.createElement("li");
        li.textContent = item;
        li.tabIndex = 0;
        list.appendChild(li);
      }
      const note = document.createElement("p");
      note.textContent =
        "Enter order as comma-separated values in the same list order if drag/drop is unavailable.";
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = items.join(", ");
      input.name = question.id;
      fieldset.appendChild(list);
      fieldset.appendChild(note);
      fieldset.appendChild(input);
    } else {
      for (const option of question.options || []) {
        const wrapper = document.createElement("label");
        wrapper.className = "option-row";
        const input = document.createElement("input");
        input.type = question.type === "multiple-choice" ? "checkbox" : "radio";
        input.name = question.id;
        input.value = option.id;
        wrapper.appendChild(input);
        wrapper.append(` ${option.text}`);
        fieldset.appendChild(wrapper);
      }
    }

    const feedback = document.createElement("p");
    feedback.id = `${question.id}-feedback`;
    feedback.className = "question-feedback";
    fieldset.appendChild(feedback);

    form.appendChild(fieldset);
  }

  const submitButton = document.createElement("button");
  submitButton.type = "submit";
  submitButton.textContent = "Submit Assessment";
  form.appendChild(submitButton);

  const summary = document.createElement("section");
  summary.className = "assessment-summary";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const answers = assessment.questions.map((question) => {
      if (question.type === "fill-blank") {
        const input = form.elements.namedItem(question.id);
        return {
          questionId: question.id,
          selectedAnswers: [input?.value || ""],
        };
      }

      if (question.type === "execution-order") {
        const input = form.elements.namedItem(question.id);
        const sequence = String(input?.value || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
        return {
          questionId: question.id,
          selectedAnswers: sequence,
        };
      }

      const selectedAnswers = Array.from(
        form.querySelectorAll(`input[name="${question.id}"]:checked`),
      ).map((input) => input.value);
      return {
        questionId: question.id,
        selectedAnswers,
      };
    });

    const result = await onSubmit(answers);

    for (const item of result.results) {
      const feedback = form.querySelector(`#${item.questionId}-feedback`);
      if (!feedback) continue;
      feedback.textContent = item.correct
        ? `✅ Correct. ${item.explanation}`
        : `❌ Incorrect. ${item.explanation}`;
      feedback.dataset.state = item.correct ? "correct" : "incorrect";
    }

    summary.innerHTML = `
      <h4>Assessment Result</h4>
      <p>Score: ${result.score}%</p>
      <p>Correct: ${result.correctAnswers} / ${result.totalQuestions}</p>
      <p>Status: ${result.passed ? "Passed" : "Not Passed"}</p>
    `;
  });

  container.innerHTML = "";
  container.append(form, summary);
}
