# Exercise: Fix asynchronous ordering and reliability

## Scenario

You are validating two API endpoints and must ensure deterministic behavior.

## Tasks

1. Convert callback-based code into Promise-based code.
2. Convert Promise chains to `async/await`.
3. Execute two requests concurrently.
4. Add retry with exponential backoff for transient failures.
5. Cancel a request when timeout is exceeded using `AbortController`.

## Acceptance criteria

- No floating Promises.
- Rejected Promises are handled.
- Timeouts are explicit and bounded.
- Concurrent requests complete with deterministic assertions.

## Hint

Use `Promise.race` for timeout wrappers and `Promise.allSettled` for partial failure visibility.
