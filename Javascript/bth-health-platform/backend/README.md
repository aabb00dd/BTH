# Express API

The backend uses SQLite for question templates, course and unit reference data, feedback, and answer history. All HTTP routes are mounted under `/api`.

```sh
npm ci
npm start
npm test -- --runInBand
```

Run these commands from this directory with Node.js 24. This folder contains [environment variable defaults](.env.example). Export overrides in the shell or run `node --env-file=.env server.js` after creating a local `.env` file. The default database is an ignored copy of the bundled practice seed. Jest uses a separate in-memory database.

## API guide

| Request | Purpose |
| --- | --- |
| `GET /api/course/all`, `GET /api/unit/all` | Read course and unit reference data |
| `GET /api/question/random?course_code=CODE&count=1` | Generate a practice instance and return its signed `practice_token` |
| `POST /api/question/check-answer` | Submit `answer` and `practice_token`, then record the grading outcome |
| `POST /api/question/add` | Store a template with `course_codes`, an arithmetic formula, and JSON parameter definitions |
| `GET /api/question/questions/:id`, `PUT /api/question/questions/:id` | Retrieve or edit a template |
| `GET /api/answer/history/aggregated` | Return counts of correct and incorrect answers across time, with optional filters |

Practice formulas support arithmetic, named numeric variables, and indexed medicine fields. Lookup selectors accept only medicine names or IDs. Administrative API routes are for local coursework use. See the [project deployment notes](../README.md#data-and-deployment-limits).
