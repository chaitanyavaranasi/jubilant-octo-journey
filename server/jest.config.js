export default {
  testEnvironment: 'node',
  transform: {},
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'db/**/*.js',
    'services/**/*.js',
    'routes/**/*.js',
    '!db/migrate.js'
  ],
  coverageDirectory: 'coverage',
  verbose: true
};
