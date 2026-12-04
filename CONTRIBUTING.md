# Contributing to QA Automation Academy

Thank you for contributing.

## Local setup

1. Install Node.js 20+.
2. Install dependencies with `npm install`.
3. Run full platform with `npm run dev`.

## Adding a new module

1. Create a new folder under `curriculum/` using numeric ordering.
2. Add `module.json` with `id`, `order`, `title`, `status`, and `prerequisites`.
3. Add unit folders `unit-xx-slug`.
4. Add `metadata.json` for each unit.
5. For published units, add full content files (`lesson.md`, `assessment/questions.json`, etc.).
6. Run `npm run curriculum:validate` and `npm run curriculum:generate`.

## Unit structure requirements

Every complete/published unit should include:

- `metadata.json`
- `lesson.md`
- `examples/`
- `exercises/exercise.md`
- `solutions/solution.md`
- `assessment/questions.json`
- `interview.md`
- `checklist.json`
- `references.md`

## Content quality

- Write in English.
- Keep examples deterministic.
- Avoid hardcoded private credentials or company references.
- Mark incomplete units as `upcoming` or `draft`.

## Tests

- Run `npm test`.
- Run `npm run curriculum:validate`.
- Run `npm run build`.

## Pull requests

Include:

- Scope summary.
- Screenshots for UI changes.
- Tests added/updated.
- Any known limitations.
