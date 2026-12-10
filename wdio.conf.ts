import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { browser } from '@wdio/globals';

export const config: WebdriverIO.Config = {
  runner: 'local',
  specs: ['./tests/wdio/**/*.spec.ts'],
  tsConfigPath: './tests/wdio/tsconfig.json',
  baseUrl: 'http://127.0.0.1:4173',
  maxInstances: 1,
  capabilities: [{
    browserName: 'chrome',
    'goog:chromeOptions': {
      args: [
        '--window-size=1280,800',
        ...(process.env.HEADED === '1' ? [] : ['--headless=new']),
      ],
    },
  }],
  cacheDir: resolve('.cache/webdriverio'),
  logLevel: 'error',
  framework: 'mocha',
  reporters: ['spec'],
  waitforTimeout: 5_000,
  connectionRetryCount: 0,
  specFileRetries: 0,
  mochaOpts: { ui: 'bdd', timeout: 15_000, retries: 0 },
  async afterTest(test, _context, { passed }) {
    if (!passed) {
      await mkdir('artifacts/wdio', { recursive: true });
      const name = test.title.replace(/[^a-zA-Z0-9_-]+/g, '-');
      await browser.saveScreenshot(`artifacts/wdio/${name}.png`);
    }
  },
};
