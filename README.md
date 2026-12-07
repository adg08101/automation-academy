# QA Automation Academy

**Slogan:** From QA Fundamentals to Automation Architecture.

QA Automation Academy is an open-source learning platform that helps engineers progress from QA fundamentals to Senior SDET and Automation Architect capabilities.

## Educational objectives

- Teach end-to-end automation engineering with progressive difficulty.
- Separate educational content from presentation logic.
- Provide dual runtime modes:
  - **Static mode** for GitHub Pages.
  - **Server mode** for dynamic discovery, validation, and local mock APIs.

## Features

- Dynamic curriculum discovery and generated manifest.
- Reusable assessment engine (client + server validation).
- Async programming module introduced before Cypress.
- First complete Cypress unit and planned units 02–15.
- Spark advanced functions unit in `09-database-testing` backed by a practical notebook.
- Interactive asynchronous visualizations (educational simulations).
- Progress tracking with LocalStorage import/export.
- Express playground API for automation practice.

## Technology stack

- Frontend: HTML5, CSS3, Vanilla JavaScript (ES Modules), Vite.
- Content: JSON + Markdown.
- Backend: Node.js, Express, dotenv.
- Testing: Vitest + Supertest.
- Automation module targets: TypeScript, Cypress, Playwright, REST API, SQL, CI/CD.

## Architecture

Top-level structure:

- `src/` frontend app, components, services.
- `curriculum/` source-of-truth educational content.
- `scripts/` manifest generation and curriculum validation.
- `server/` Express app, services, routes, middleware.
- `projects/` runnable automation project placeholders.

## Learning roadmap

Modules include:

1. Fundamentals
2. TypeScript
3. Asynchronous Programming
4. Cypress
5. Playwright
6. Framework Architecture
7. Design Patterns and SOLID
8. API Testing
9. Database Testing and SQL
10. CI/CD
11. Performance
12. Accessibility
13. AI-Driven Testing and MCP
14. Interview Preparation
15. Real-World Projects

## Installation

```bash
npm install
```

## Local execution

Run client and server together:

```bash
npm run dev
```

Run backend only:

```bash
npm run dev:server
```

Run frontend only:

```bash
npm run dev:client
```

## Build and production run

```bash
npm run build
npm start
```

Then open `http://localhost:3000`.

## Testing

```bash
npm run curriculum:validate
npm test
npm run test:api
npm run test:unit
```

Optional commands:

```bash
npm run test:cypress
npm run test:playwright
```

## Curriculum tooling

Generate manifest:

```bash
npm run curriculum:generate
```

Validate curriculum:

```bash
npm run curriculum:validate
```

## Deployment

- **GitHub Pages (Static mode):** build frontend and publish `dist/`.
- **Server mode:** run Express for API endpoints and curriculum discovery.

> GitHub Pages cannot run Node.js/Express. Server-dependent features are available only in server mode.

## Contributing

See `CONTRIBUTING.md`.

## License

This project is distributed under the MIT license. See `LICENSE`.
