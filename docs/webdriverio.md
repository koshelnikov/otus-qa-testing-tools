# WebdriverIO + Mocha

Выполните [подготовку окружения](setup.md) и оставьте страницу запущенной. Готовые файлы: [конфигурация](../wdio.conf.ts), [тесты](../tests/wdio/login.spec.ts).

## 1. Установите зависимости

После общего `npm ci` этот шаг уже выполнен. Для настройки вручную:

```powershell
npm.cmd install -D webdriverio@10.2.0 @wdio/cli@10.2.0 @wdio/local-runner@10.2.0 @wdio/mocha-framework@10.2.0 @wdio/spec-reporter@10.2.0 @wdio/globals@10.2.0 @types/mocha@10.0.10
```

## 2. Настройте запуск

Настройки запуска находятся в `wdio.conf.ts`. При самостоятельной настройке создайте этот файл. Минимальная конфигурация:

```typescript
export const config: WebdriverIO.Config = {
  runner: 'local',
  specs: ['./tests/wdio/**/*.spec.ts'],
  tsConfigPath: './tests/wdio/tsconfig.json',
  baseUrl: 'http://127.0.0.1:4173',
  maxInstances: 1,
  capabilities: [{
    browserName: 'chrome',
    'goog:chromeOptions': { args: ['--headless=new'] },
  }],
  framework: 'mocha',
  reporters: ['spec'],
  waitforTimeout: 5_000,
  mochaOpts: { ui: 'bdd', timeout: 15_000, retries: 0 },
};
```

В готовом конфиге дополнительно настроены размер окна, каталог драйверов, переключение `HEADED` и screenshot при падении. Сохраните эти настройки для следующих шагов. Java и отдельный Selenium Server для этого локального запуска не нужны.

## 3. Напишите тесты

Тесты находятся в `tests/wdio/login.spec.ts`. Начните с успешного входа:

```typescript
import { browser, $, expect } from '@wdio/globals';

describe('Форма входа', () => {
  it('T01: успешный вход', async () => {
    await browser.url('/');
    await $('[data-testid="email"]').setValue('qa@example.test');
    await $('[data-testid="password"]').setValue('Demo123!');
    await $('[data-testid="submit"]').click();

    await expect($('[data-testid="status"]')).toBeDisplayed();
    await expect($('[data-testid="status"]')).toHaveText('Добро пожаловать, QA!');
    await expect($('[data-testid="error"]')).not.toBeDisplayed();
  });
});
```

`describe` объединяет тесты в группу, `it` описывает отдельный тест. Добавьте ещё два `it` в тот же `describe`; сверяйтесь с [полным файлом](../tests/wdio/login.spec.ts). Перед проверкой текста проверьте видимость сообщения через `toBeDisplayed()`:

| Тест | Изменение и проверки |
| --- | --- |
| T02 | Пароль `wrong-password`; `error` → `toHaveText('Неверный email или пароль.')`; `status` → `not.toBeDisplayed()` |
| T03 | URL `/?delay=1500`; после клика: `submit` → `toBeDisabled()`, `status` → `Проверяем данные…`, затем → `Добро пожаловать, QA!`, `submit` → `toBeEnabled()`, `error` скрыт |

Каждый тест открывает страницу заново. Действия и assertions выполняются с `await`. Фиксированные `browser.pause()` не нужны.

## 4. Запустите тесты

```powershell
# Три теста, headless
npm.cmd run test:wdio

# Только T01
npm.cmd run test:wdio -- --mochaOpts.grep T01

# Только файл
npm.cmd run test:wdio -- --spec ./tests/wdio/login.spec.ts

# С открытым браузером (готовый конфиг)
$env:HEADED = '1'
try { npm.cmd run test:wdio } finally { Remove-Item Env:\HEADED }
```

Ожидается `3 passing` в терминале.

## 5. Разберите ошибку проверки

В **T01** замените ожидаемый текст `Добро пожаловать, QA!` на `Добро пожаловать, ADMIN!`. Запустите только T01. Тест завершится с ненулевым кодом выхода. В терминале сравните `Expected` — ожидаемый текст — и `Received` — фактический текст страницы.

Откройте screenshot из `artifacts/wdio/`: его сохраняет hook `afterTest` из готового конфига. Убедитесь, что на странице осталось приветствие `QA`: причина падения — изменённое ожидание теста. Верните исходный текст проверки, повторите T01 и убедитесь, что тест проходит.

Справка: [конфигурация](https://webdriver.io/docs/configuration), [ожидания](https://webdriver.io/docs/autowait/), [TypeScript](https://webdriver.io/docs/typescript/).
