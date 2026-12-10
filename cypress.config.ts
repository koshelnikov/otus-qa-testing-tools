import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:4173',
    specPattern: 'tests/cypress/**/*.cy.ts',
    supportFile: false,
    fixturesFolder: false,
    testIsolation: true,
  },
  defaultCommandTimeout: 5_000,
  viewportWidth: 1280,
  viewportHeight: 800,
  retries: 0,
  video: false,
  screenshotOnRunFailure: true,
  screenshotsFolder: 'artifacts/cypress/screenshots',
});
