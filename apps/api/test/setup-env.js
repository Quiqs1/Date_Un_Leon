import { config } from 'dotenv';

config({ path: '../../.env', quiet: true });

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl) {
  throw new Error('TEST_DATABASE_URL must be set before running API integration tests.');
}

if (testDatabaseUrl === process.env.DATABASE_URL) {
  throw new Error('API tests must not use the development or production database.');
}

let databaseName;
try {
  databaseName = new URL(testDatabaseUrl).pathname.slice(1);
} catch {
  throw new Error('TEST_DATABASE_URL must be a valid PostgreSQL URL.');
}

if (databaseName !== 'uniconnect_test') {
  throw new Error('API tests must use the uniconnect_test database.');
}

process.env.DATABASE_URL = testDatabaseUrl;
process.env.JWT_SECRET = 'integration-test-only-secret-never-use-in-production';
