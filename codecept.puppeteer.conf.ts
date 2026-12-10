import { resolve } from 'node:path';

export const config: CodeceptJS.MainConfig = {
  name: 'CodeceptJS + Puppeteer',
  tests: resolve('tests/codecept-puppeteer/*.spec.ts').replaceAll('\\', '/'),
  output: resolve('artifacts/codecept-puppeteer'),
  require: ['tsx/esm'],
  noGlobals: true,
  timeout: 15,
  mocha: { retries: 0, failZero: true },
  helpers: {
    Puppeteer: {
      url: 'http://127.0.0.1:4173',
      show: process.env.HEADED === '1',
      windowSize: '1280x800',
      restart: true,
      waitForTimeout: 5_000,
      waitForAction: 0,
      chrome: { channel: 'chrome' },
    },
  },
  plugins: { screenshot: { enabled: true, on: 'fail', fullPageScreenshots: true } },
};

