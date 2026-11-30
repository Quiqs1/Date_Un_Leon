import { config } from 'dotenv';

config({ path: '../../.env', quiet: true });

const testDatabaseUrl = process.env.TEST_DATABASE_URL
  ?? 'postgresql://uniconnect_test:test_only_password@127.0.0.1:5433/uniconnect_test?schema=public';

if (testDatabaseUrl === process.env.DATABASE_URL) {
  throw new Error('API tests must not use the development or production database.');
}

if (new URL(testDatabaseUrl).pathname.slice(1) !== 'uniconnect_test') {
  throw new Error('API tests must use the uniconnect_test database.');
}

process.env.DATABASE_URL = testDatabaseUrl;
