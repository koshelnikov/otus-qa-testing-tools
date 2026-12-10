# Puppeteer + Mocha

Выполните [подготовку окружения](setup.md) и оставьте страницу запущенной. Готовые файлы: [конфигурация Mocha](../.mocharc.puppeteer.json), [настройка Puppeteer](../.puppeteerrc.json), [тесты](../tests/puppeteer/login.spec.ts).

## 1. Установите зависимости

После общего `npm ci` пакеты уже установлены. При настройке вручную сначала создайте `.puppeteerrc.json`, чтобы использовать установленный Chrome без дополнительной загрузки:

```json
{
  "skipDownload": true
}
```

Затем установите пакеты:

```powershell
npm.cmd install -D puppeteer@26.1.0 mocha@12.0.3 @types/mocha@10.0.10
```

Puppeteer управляет браузером, Mocha запускает тесты, `node:assert/strict` выполняет проверки. Последний входит в Node.js и отдельно не устанавливается.

## 2. Настройте запуск

Создайте `.mocharc.puppeteer.json`:

```json
{
  "spec": ["tests/puppeteer/**/*.spec.ts"],
  "timeout": 15000,
  "retries": 0,
  "reporter": "spec"
}
```

В `package.json` команда `test:puppeteer` содержит `mocha --config .mocharc.puppeteer.json`. Node.js 24 выполняет используемый в примерах TypeScript без отдельного загрузчика. Типы проверяются командой `npm.cmd run typecheck`, а не во время запуска Mocha.

Для проверки типов сохраните [tests/puppeteer/tsconfig.json](../tests/puppeteer/tsconfig.json): он наследует общие настройки и подключает типы `node` и `mocha`.

## 3. Напишите тесты

Создайте `tests/puppeteer/login.spec.ts`. Начните с успешного входа и hooks для управления браузером:

```typescript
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
});
```

`before` запускает браузер один раз. `beforeEach` создаёт чистый context для каждого теста. `afterEach` сохраняет screenshot при падении и закрывает context; `after` закрывает браузер. В `afterEach` нужна обычная функция: Mocha передаёт текущий тест через `this`.

`locator` ожидает готовность элемента к действию. `assert.equal` сравнивает значение один раз: перед ним тест явно дожидается результата через `waitForFunction` или `waitForSelector`. В T01 `data-state="success"` означает завершение имитации входа, а текст проверяется отдельно. Фиксированная пауза не нужна.

Добавьте ещё два `it` в тот же `describe`; сверяйтесь с [полным файлом](../tests/puppeteer/login.spec.ts):

| Тест | Изменение и проверки |
| --- | --- |
| T02 | Пароль `wrong-password`; дождаться видимого `error`, сравнить текст ошибки, дождаться скрытого `status` |
| T03 | URL `/?delay=1500`; дождаться `submit.disabled`, проверить `Проверяем данные…`, дождаться `data-state="success"`, проверить приветствие, доступность кнопки и отсутствие ошибки |

## 4. Запустите тесты

```powershell
# Три теста, headless
npm.cmd run test:puppeteer

# Только T01
npm.cmd run test:puppeteer -- --grep T01

# С открытым браузером
$env:HEADED = '1'
try { npm.cmd run test:puppeteer } finally { Remove-Item Env:\HEADED }
```

Ожидается `3 passing` в терминале. Настройка `skipDownload` предполагает установленный Chrome; она не закрепляет его версию.

## 5. Разберите ошибку проверки

В **T01** замените ожидаемый текст `Добро пожаловать, QA!` на `Добро пожаловать, ADMIN!`. Выполните `npm.cmd run test:puppeteer -- --grep T01`.

Тест падает на `assert.equal`: в терминале отображаются `actual` и `expected`. Откройте screenshot из `artifacts/puppeteer/` и сравните текст страницы с ожиданием. Снимок сохраняет написанный в тесте hook, а не встроенная настройка Puppeteer. Верните исходный текст и повторите T01.

Справка: [Locators](https://pptr.dev/guides/page-interactions), [запуск браузера](https://pptr.dev/api/puppeteer.launchoptions), [Mocha и TypeScript](https://mochajs.org/explainers/typescript/). [Общее сравнение решений](comparison.md).
