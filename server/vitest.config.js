import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    // Neon latency spikes need generous timeouts; one shared database means
    // test files must not run in parallel.
    testTimeout: 30000,
    hookTimeout: 90000,
    fileParallelism: false,
    globalSetup: ['tests/global-setup.js'],
  },
});