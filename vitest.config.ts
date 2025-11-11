import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true, // Mocha-style globals
    environment: "node", // Node environment
    include: ["test/**/*.test.ts"], // recursive test files
    exclude: ["test/browser/**/*.js", "test/utils/relay.js"], // ignored files
    slowTestThreshold: 1000, // flag slow tests after 1s
    bail: 0, // 0 = do not stop on first failure
    testTimeout: 30000, // timeout for individual tests
    hookTimeout: 30000, // timeout for hooks like beforeEach
    reporters: ["default"], // closest to Mocha 'spec' reporter
    coverage: {
      reporter: ["text", "lcov"], // coverage output formats
    },
  },
});
