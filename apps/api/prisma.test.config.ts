import { config } from 'dotenv';

config({ path: '../../.env', quiet: true });

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl) {
  throw new Error('TEST_DATABASE_URL must be set before running test database migrations.');
}

if (testDatabaseUrl === process.env.DATABASE_URL) {
  throw new Error('TEST_DATABASE_URL must not point to the development or production database.');
}

const databaseName = new URL(testDatabaseUrl).pathname.slice(1);

if (databaseName !== 'uniconnect_test') {
  throw new Error('TEST_DATABASE_URL must use the uniconnect_test database.');
}

export default {
  schema: 'prisma/schema.prisma',
  datasource: {
    url: testDatabaseUrl,
  },
};
