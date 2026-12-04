# Cypress Fundamentals and Execution Model

## Learning objectives

- Explain how Cypress runs inside the browser and communicates with Node.
- Describe command queue scheduling and why `cy.*` is not a native Promise.
- Apply retryable queries and assertions to reduce flakiness.
- Compare Cypress chainables with Playwright locators and async/await.

## Technical theory

Cypress schedules commands in a deterministic queue. Commands are executed later; assertions are retried until timeout. This is different from Playwright where each action is an async call awaited directly.

## Cypress vs Playwright comparison

- Cypress: queued chainable commands, implicit retries on many commands.
- Playwright: explicit `await`, web-first assertions with auto-waiting.
- Cypress `cy.session`: cache session setup logic.
- Playwright `storageState`: persist and reuse authenticated state.

## Best practices

1. Use stable locators (`data-*` attributes).
2. Prefer assertions over arbitrary waits.
3. Keep test state isolated.
4. Use custom commands for repeated workflows.

## Common mistakes

- Mixing sync variables with async Cypress command results.
- Using `cy.wait(5000)` instead of waiting for a network alias or DOM condition.
- Overusing UI login when `cy.session` can reduce setup cost.

## Summary

Cypress is reliable when you embrace its queue model and retryability rather than forcing Promise-style execution.
