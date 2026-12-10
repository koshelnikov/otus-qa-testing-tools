# Playwright Test

Выполните [подготовку окружения](setup.md) и оставьте страницу запущенной. Готовые файлы: [конфигурация](../playwright.config.ts), [тесты](../tests/playwright/login.spec.ts).

## 1. Установите зависимости

После общего `npm ci` пакет уже установлен. Для настройки вручную:

```powershell
npm.cmd install -D @playwright/test@1.65.2
npx.cmd playwright install chromium
```

## 2. Настройте запуск

Настройки запуска находятся в `playwright.config.ts`. При самостоятельной настройке создайте этот файл:

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/playwright',
  testMatch: '**/*.spec.ts',
  timeout: 15_000,
  expect: { timeout: 5_000 },
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'artifacts/playwright-report', open: 'never' }],
  ],
  outputDir: 'artifacts/playwright',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    browserName: 'chromium',
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
```

`retain-on-failure` сохраняет trace при первом падении даже с `retries: 0`. Сервер запускается отдельной командой `npm.cmd start`, как и для остальных инструментов.

## 3. Напишите тесты

Тесты находятся в `tests/playwright/login.spec.ts`. Начните с успешного входа:

```typescript
import { test, expect } from '@playwright/test';

test('T01: успешный вход', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email', { exact: true }).fill('qa@example.test');
  await page.getByLabel('Пароль', { exact: true }).fill('Demo123!');
  await page.getByRole('button', { name: 'Войти', exact: true }).click();

  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Добро пожаловать, QA!');
  await expect(page.getByRole('alert')).toBeHidden();
});
```

Каждый вызов `test` описывает отдельный сценарий. Добавьте ещё два `test`; сверяйтесь с [полным файлом](../tests/playwright/login.spec.ts). Перед проверкой текста проверьте видимость сообщения через `toBeVisible()`:

| Тест | Изменение и проверки |
| --- | --- |
| T02 | Пароль `wrong-password`; `getByRole('alert')` → `toHaveText('Неверный email или пароль.')`; `status` → `toBeHidden()` |
| T03 | URL `/?delay=1500`; кнопка → `toBeDisabled()`, `status` → `Проверяем данные…`, затем → `Добро пожаловать, QA!`, кнопка → `toBeEnabled()`, `alert` скрыт |

Fixture `page` предоставляет страницу в отдельном browser context для каждого теста. Действия и assertions выполняются с `await`; `expect(locator)` повторяет проверку до её успеха или истечения таймаута. Фиксированный `waitForTimeout(1500)` не нужен.

## 4. Запустите тесты

```powershell
# Три теста, headless
npm.cmd run test:playwright

# Только T01
npm.cmd run test:playwright -- --grep T01

# Только файл
npm.cmd run test:playwright -- tests/playwright/login.spec.ts

# С открытым браузером
npm.cmd run test:playwright:headed

# Интерактивно
npm.cmd run test:playwright:ui
```

Ожидается `3 passed` в терминале.

## 5. Откройте HTML-отчёт и trace успешного теста

Сервер `npm.cmd start` должен работать в первом терминале. Во втором выполните:

```powershell
npm.cmd run demo:playwright:trace
npm.cmd run report:playwright
```

Первая команда запускает только T03 с `--trace on`. Ожидается `1 passed`; trace сохраняется даже для успешного теста. Вторая команда открывает HTML-отчёт.

1. Откройте **T03: вход с задержкой**, затем его trace.
2. Найдите `toBeDisabled`: кнопка заблокирована после отправки формы.
3. Сравните два шага `toHaveText`: сначала `Проверяем данные…`, затем `Добро пожаловать, QA!`. Вторая проверка ожидает смену текста; рядом видна её длительность.
4. Выберите шаг и изучите исходный код и DOM-снимок. Завершающий `toBeEnabled` проверяет доступность кнопки.

Так в одном сохранённом артефакте связаны действия, проверки и состояние страницы. У CodeceptJS + Playwright тоже есть браузерный trace, но проверки `I.seeTextEquals` в нашей конфигурации остаются в логе CodeceptJS. Подробности — в [таблице сравнения](comparison.md).

Обычный `test:playwright` сохраняет trace только при падении. Каждый новый запуск обновляет HTML-отчёт и артефакты. На странице нет запроса авторизации: вход имитируется локально, поэтому такого запроса не будет и во вкладке Network.

## 6. Разберите ошибку в отчёте

В **T01** замените ожидаемый текст `Добро пожаловать, QA!` на `Добро пожаловать, ADMIN!`.

```powershell
npm.cmd run test:playwright -- --grep T01
npm.cmd run report:playwright
```

Откройте упавший тест в HTML-отчёте и перейдите к trace. Изучите действие, DOM и ожидаемый/фактический результат. На странице осталось приветствие `QA`, а тест ожидает `ADMIN`. Screenshot и `trace.zip` находятся в `artifacts/playwright/`. У этой страницы нет запроса авторизации: вход имитируется локально.

Верните исходный текст проверки, повторите T01 и убедитесь, что тест проходит. Новый запуск обновляет отчёт и артефакты.

## 7. Дополнительно: UI Mode и запись теста

```powershell
npm.cmd run test:playwright:ui
```

Выберите T03 и запустите его кнопкой запуска. В UI Mode доступны список тестов, шаги, исходный код, DOM-снимки и сеть. Здесь тест можно запустить повторно; HTML-отчёт из шага 5 предназначен для просмотра уже завершённого запуска.

```powershell
npm.cmd run codegen:playwright
```

Откроются демостраница и Playwright Inspector. Заполните Email и пароль, нажмите «Войти»: Inspector создаст код действий. Проверьте локаторы, скопируйте нужные шаги в `.spec.ts` и добавьте проверки результата. Запись кликов сама по себе не проверяет успешный вход.

Справка: [конфигурация](https://playwright.dev/docs/test-configuration), [assertions](https://playwright.dev/docs/test-assertions), [Trace Viewer](https://playwright.dev/docs/trace-viewer), [UI Mode](https://playwright.dev/docs/test-ui-mode), [Codegen](https://playwright.dev/docs/codegen).
