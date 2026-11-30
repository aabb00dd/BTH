# SQLite models

[questionModel.js](questionModel.js) defines the application tables and handles course, question, unit, medicine, question-type, and attempt records. [feedbackModel.js](feedbackModel.js) manages feedback. Both use the shared [database connection](../db/initdatabase.js).

Values passed to SQLite use bound parameters. Table and column names come from fixed route and model choices. The bundled database serves as a seed for an ignored writable copy.
