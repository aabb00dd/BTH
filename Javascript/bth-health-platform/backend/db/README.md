# SQLite fixtures and persistence

- [question_data.db](question_data.db) is the teaching fixture. It contains reference course data and templated exercises. The committed copy starts with empty answer-history and feedback tables.
- [database_dict.js](database_dict.js) contains the original exercise and reference-data definitions.
- [initdatabase.js](initdatabase.js) opens the selected database and configures SQLite. [questionModel.js](../models/questionModel.js) defines the application tables.
- The API copies the fixture to `question_data.local.db` on first run. Set `BTH_DB_PATH` to use an existing database or a disposable path instead.
- From the backend directory, `npm run db` reloads the question data from source definitions. It deletes existing questions in the selected database, so use a disposable copy.
