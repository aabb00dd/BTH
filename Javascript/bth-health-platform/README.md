# BTH Health Platform

A team coursework application for Swedish-language medication dosage practice. Students work through randomized question templates and receive feedback on values and units. The instructor interface manages courses, question types, medicines, and units and shows aggregate practice history. The application is intended for education.

| Component | Purpose |
| --- | --- |
| [React frontend](frontend/) | Sign-in, student exercises, instructor views, and analytics |
| [Express backend](backend/) | Question generation, answer grading, record management, and feedback |
| [SQLite seed](backend/db/) | Example courses, units, question templates, and medicine reference values |
| [Backend tests](unit_tests/backend/routes/README.md) | API contract checks and an isolated SQLite integration test |

## Interface preview

![The running Swedish sign-in page offers student, employee, and other-user options](docs/images/sign-in.png)

Captured from the local production build before signing in. Student and instructor screens require the original Microsoft Entra configuration. The seeded-question integration check exercises the practice API independently.

## Architecture

```mermaid
flowchart LR
    Browser["React student and instructor views"]
    Entra["Microsoft Entra sign-in"]
    Dev["Vite development proxy"]
    API["Express API on loopback"]
    SQLite[("Local SQLite copy")]
    Seed["Bundled instructional seed"]
    Browser <-->|Sign-in and browser account| Entra
    Browser -->|Development API requests| Dev
    Dev --> API
    Browser -->|Same-origin production build| API
    API -->|Questions, reference data and attempts| SQLite
    Seed -->|First startup| SQLite
```

The sign-in flow controls navigation in the browser. The API checks local hosts and origins. See [deployment limits](#data-and-deployment-limits) for the requirements for a shared deployment.

```mermaid
sequenceDiagram
    participant UI as Student view
    participant API as Local Express API
    participant DB as SQLite
    UI->>API: Request a course practice block
    API->>DB: Read templates and reference values
    API-->>UI: Generated questions and signed practice tokens
    UI->>API: Submit answer and practice token
    API->>API: Verify token and grade value and unit
    API->>DB: Record the attempt
    API-->>UI: Return grading feedback
```

Local verification passed 149 backend tests and 2 frontend tests, ESLint, a Vite production build, and a smoke test that generated and graded a seeded question through the development proxy. The [CI workflow](../../.github/workflows/health-platform.yml) repeats tests, lint, and the build for platform changes.

## Local development

Use Node.js 24 and run these commands from this directory.

```sh
npm --prefix backend ci
npm --prefix frontend ci

# Backend terminal
npm --prefix backend start

# Frontend terminal
HOST=127.0.0.1 npm --prefix frontend start
```

Open `http://localhost:3000`. The development server proxies `/api` to Express on port 5000. To check the API and SQLite through that proxy, run `curl -fsS http://localhost:3000/api/unit/all`. The first backend launch copies the checked-in seed to an ignored local database. Use `BTH_DB_PATH` to select a different database.

Microsoft Entra sign-in requires a compatible account and an application registration with a redirect URI matching the frontend origin. Optional frontend overrides are listed in [the environment example](frontend/.env.example).

## Verification

```sh
npm --prefix backend test -- --runInBand
npm --prefix frontend run lint
npm --prefix frontend test
CI=true npm --prefix frontend run build
```

For a local single-server build, run the frontend build first, then start Express with `BTH_WEB_ROOT="$PWD/frontend/build" npm --prefix backend start`. Open the URL that matches your registered sign-in redirect. Express accepts only loopback binds and local API origins.

## Data and deployment limits

The seed contains instructional examples, medicine reference values, and no user accounts. Feedback and attempt history start empty. Keep real patient data and user submissions out of this project. The training UI can show worked answers. Signed practice tokens protect the grading payload from client edits and expire after two hours or a server restart.

The React sign-in flow controls navigation. Public deployment requires server-side authentication and role authorization on administrative routes. Restrict the local prototype to a trusted machine or private development environment.

## Coursework team

The original application credits Abdalrahman Mohammed with project leadership and frontend development, Oscar Wiktorin with backend development and architecture, Elias Karlsson with testing and backend development, and Ali Reza Hussaini with sign-in and hosting. The credits are also shown in the application.
