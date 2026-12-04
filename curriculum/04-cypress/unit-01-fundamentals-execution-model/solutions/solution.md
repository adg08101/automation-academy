# Suggested solution

- Use `cy.intercept()` and alias network calls.
- Assert final DOM state with retryable `should()` calls.
- Extract login setup into a custom command and wrap with `cy.session`.
- Keep assertions close to user-observable behavior.
