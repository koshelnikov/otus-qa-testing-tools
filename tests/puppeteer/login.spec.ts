import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { after, afterEach, before, beforeEach, describe, it } from 'mocha';
import puppeteer, { type Browser, type BrowserContext, type Page } from 'puppeteer';

describe('Форма входа', () => {
  let browser: Browser;
  let context: BrowserContext | undefined;
  let page: Page;

  before(async () => {
    browser = await puppeteer.launch({
      channel: 'chrome',
      headless: process.env.HEADED !== '1',
      defaultViewport: { width: 1280, height: 800 },
    });
  });

  beforeEach(async () => {
    context = await browser.createBrowserContext();
    page = await context.newPage();
    page.setDefaultTimeout(5_000);
  });

  afterEach(async function () {
    try {
      if (this.currentTest?.state === 'failed' && page && !page.isClosed()) {
        await mkdir('artifacts/puppeteer', { recursive: true });
        const name = this.currentTest.title.replace(/[^a-zA-Z0-9_-]+/g, '-');
        await page.screenshot({ path: `artifacts/puppeteer/${name}.png`, fullPage: true });
      }
    } finally {
      await context?.close();
      context = undefined;
    }
  });

  after(async () => {
    await browser?.close();
  });

  it('T01: успешный вход', async () => {
    await page.goto('http://127.0.0.1:4173/');
    await page.locator('[data-testid="email"]').fill('qa@example.test');
    await page.locator('[data-testid="password"]').fill('Demo123!');
    await page.locator('[data-testid="submit"]').click();

    await page.waitForFunction(() =>
      document.querySelector('[data-testid="status"]')?.getAttribute('data-state') === 'success');
    await page.waitForSelector('[data-testid="status"]', { visible: true });
    assert.equal(await page.$eval('[data-testid="status"]', el => el.textContent), 'Добро пожаловать, QA!');
    await page.waitForSelector('[data-testid="error"]', { hidden: true });
  });

  it('T02: неверный пароль', async () => {
    await page.goto('http://127.0.0.1:4173/');
    await page.locator('[data-testid="email"]').fill('qa@example.test');
    await page.locator('[data-testid="password"]').fill('wrong-password');
    await page.locator('[data-testid="submit"]').click();

    await page.waitForSelector('[data-testid="error"]', { visible: true });
    assert.equal(await page.$eval('[data-testid="error"]', el => el.textContent), 'Неверный email или пароль.');
    await page.waitForSelector('[data-testid="status"]', { hidden: true });
  });

  it('T03: вход с задержкой', async () => {
    await page.goto('http://127.0.0.1:4173/?delay=1500');
    await page.locator('[data-testid="email"]').fill('qa@example.test');
    await page.locator('[data-testid="password"]').fill('Demo123!');
    await page.locator('[data-testid="submit"]').click();

    await page.waitForFunction(() => document.querySelector<HTMLButtonElement>('[data-testid="submit"]')?.disabled);
    await page.waitForSelector('[data-testid="status"]', { visible: true });
    assert.equal(await page.$eval('[data-testid="status"]', el => el.textContent), 'Проверяем данные…');
    await page.waitForFunction(() =>
      document.querySelector('[data-testid="status"]')?.getAttribute('data-state') === 'success');
    assert.equal(await page.$eval('[data-testid="status"]', el => el.textContent), 'Добро пожаловать, QA!');
    await page.waitForFunction(() => document.querySelector<HTMLButtonElement>('[data-testid="submit"]')?.disabled === false);
    await page.waitForSelector('[data-testid="error"]', { hidden: true });
  });
});
