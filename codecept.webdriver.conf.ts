import { resolve } from 'node:path';

export const config: CodeceptJS.MainConfig = {
  name: 'CodeceptJS + WebDriver (WebdriverIO)',
  tests: resolve('tests/codecept-webdriver/*.spec.ts').replaceAll('\\', '/'),
  output: resolve('artifacts/codecept-webdriver'),
  require: ['tsx/esm'],
  noGlobals: true,
  timeout: 15,
  mocha: { retries: 0, failZero: true },
  helpers: {
    WebDriver: {
      url: 'http://127.0.0.1:4173',
      browser: 'chrome',
      windowSize: '1280x800',
      restart: true,
      waitForTimeout: 5_000,
      logLevel: 'error',
      desiredCapabilities: {
        'goog:chromeOptions': {
          args: [
            '--window-size=1280,800',
            ...(process.env.HEADED === '1' ? [] : ['--headless=new']),
          ],
        },
      },
    },
  },
  plugins: { screenshot: { enabled: true, on: 'fail', fullPageScreenshots: true } },
};

