import { resolve } from 'node:path';

export const config: CodeceptJS.MainConfig = {
  name: 'CodeceptJS + Playwright',
  tests: resolve('tests/codecept-playwright/*.spec.ts').replaceAll('\\', '/'),
  output: resolve('artifacts/codecept-playwright'),
  require: ['tsx/esm'],
  noGlobals: true,
  timeout: 15,
  mocha: { retries: 0, failZero: true },
  helpers: {
    Playwright: {
      url: 'http://127.0.0.1:4173',
      browser: 'chromium',
      show: process.env.HEADED === '1',
      windowSize: '1280x800',
      restart: 'context',
      waitForTimeout: 5_000,
      waitForAction: 0,
      trace: true,
      keepTraceForPassedTests: false,
    },
  },
  plugins: { screenshot: { enabled: true, on: 'fail', fullPageScreenshots: true } },
};

