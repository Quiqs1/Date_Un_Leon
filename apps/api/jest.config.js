export default {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/test/**/*.test.js'],
  setupFiles: ['<rootDir>/test/setup-env.js'],
  transform: {},
  collectCoverageFrom: ['dist/src/**/*.js', '!dist/src/db.js'],
  coverageDirectory: '<rootDir>/coverage',
};
