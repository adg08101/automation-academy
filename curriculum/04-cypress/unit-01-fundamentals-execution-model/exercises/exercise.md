# Exercise: Replace unstable waits

## Goal

Refactor unstable Cypress steps that rely on `cy.wait(time)` into deterministic synchronization.

## Tasks

1. Replace fixed waits with network aliases.
2. Replace fixed waits with retryable DOM assertions.
3. Add a custom command for repeated login setup.
4. Explain why direct `await cy.get()` is incorrect.

## Acceptance criteria

- No hard-coded waits remain.
- Assertions describe expected state changes.
- Test remains readable and deterministic.
