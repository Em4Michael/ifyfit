import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/ifyfit_test?replicaSet=rs0',
      JWT_SECRET: 'test-only-secret-test-only-secret-000',
      WEB_ORIGIN: 'http://localhost:3000',
    },
  },
});
