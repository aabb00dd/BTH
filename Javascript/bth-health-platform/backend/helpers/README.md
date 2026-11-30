# Backend helpers

[questionHelpers.js](questionHelpers.js) resolves template variables, prepares question text, and grades values and units. [expression.js](expression.js) supports a limited arithmetic grammar. [practiceToken.js](practiceToken.js) signs question grading data and checks expiration.

[Course](courseHelpers.js), [medicine](medicineHelpers.js), and [unit](unitsHelpers.js) helpers implement validation for their respective routes. The medicine helper makes a time-limited reachability check to the normalized reference host.
