# Express routes

[server.js](../server.js) mounts these modules under `/api`. See [the API guide](../README.md#api-guide) for endpoint examples and development instructions.

- [Question routes](questionRoutes.js) create and edit templates, generate practice blocks, and grade answers.
- [Course](courseRoutes.js), [unit](unitsRoutes.js), [medicine](medicineRoutes.js), and [question type](qtypeRoutes.js) routes manage reference data.
- [Answer history](answerHistoryRoutes.js) aggregates attempts. [Feedback](feedbackRoutes.js) handles messages and their removal.
