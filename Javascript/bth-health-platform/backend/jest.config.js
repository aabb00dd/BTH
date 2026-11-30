module.exports = {
    rootDir: "..", // Move up one level from backend
    testMatch: ["<rootDir>/unit_tests/**/*.test.js"], // Match all test files inside unit_tests
    modulePaths: ["<rootDir>/backend/node_modules"],
    setupFiles: ["<rootDir>/unit_tests/backend/setup.js"],
    testEnvironment: "node",
  };
  