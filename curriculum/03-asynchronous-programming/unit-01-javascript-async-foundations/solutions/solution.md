# Suggested solution approach

1. Replace callbacks with Promise-returning helpers.
2. Wrap each awaited call in `try/catch` when failures are expected.
3. Use `Promise.all` for all-or-nothing concurrency and `Promise.allSettled` for mixed results.
4. Add a reusable retry helper with max attempts and backoff.
5. Implement timeout wrappers and abort signals.
