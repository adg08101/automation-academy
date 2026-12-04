# JavaScript Asynchronous Foundations for QA

## Learning objectives

By the end of this unit, you can explain and apply:

- Synchronous vs asynchronous execution.
- Call Stack, Memory Heap, Event Loop, task queue, and microtask queue.
- Promises, async/await, `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any`.
- Sequential vs concurrent execution and concurrency vs parallelism.
- Timeouts, retries, polling, and exponential backoff.
- Cypress command queue vs native JavaScript Promise behavior.
- Playwright async/await and auto-waiting patterns.

## Prerequisites

- Basic JavaScript syntax.
- TypeScript fundamentals.
- Basic HTTP concepts.

## Theory and architecture

### Runtime model

JavaScript executes one call stack at a time. Async APIs delegate work, then enqueue callbacks as macrotasks or microtasks. Microtasks (Promise callbacks) are drained before the next macrotask.

### Why QA engineers care

Many flaky tests come from synchronization errors, not selector errors. Understanding queues and scheduling helps you avoid arbitrary waits and race conditions.

### Cypress vs Playwright mental model

- **Cypress**: `cy.*` calls are queued commands (Chainable), not native Promises.
- **Playwright**: commands are standard async calls and require `await`.

## Best practices

1. Prefer explicit synchronization over hard sleeps.
2. Use deterministic retries with bounded attempts.
3. Always handle rejected Promises in tests and utilities.
4. Avoid floating Promises (`void` or missing `await`).
5. Keep async helper functions pure when possible.

## Common anti-patterns

- Missing `await` in Playwright tests.
- Treating `cy.get()` as a Promise and trying `await cy.get()`.
- Catching errors and swallowing them without assertions.
- Global mutable state updated from concurrent requests.

## Visualizations in this unit

Use the interactive simulator in the UI for:

- Call stack execution steps.
- Event loop microtask/macrotask ordering.
- Promise state transitions.
- Cypress queue scheduling simulation.
- Playwright async sequence simulation.

## Summary

Asynchronous literacy is a core prerequisite for stable automation. Apply runtime fundamentals first, then framework-specific synchronization strategies.

