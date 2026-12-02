export default {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/test/unit/**/*.test.js'],
  transform: {},
  collectCoverageFrom: ['dist/src/**/*.js', '!dist/src/db.js'],
  coverageDirectory: '<rootDir>/coverage',
};
