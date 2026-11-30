# Backend automated tests

From the [backend directory](../../../backend/), run `npm test -- --runInBand`. Jest covers route validation, error responses, formula generation, answer grading, and SQLite persistence. The integration suite creates a question in memory, generates a practice instance, submits an answer, and checks aggregated history. External medicine-link requests are mocked.

The tests under [models](../models/) also retain the original mock-router contract exercises. The integration suite validates the mounted production routes.
