# CodeceptJS + Puppeteer

Выполните [подготовку окружения](setup.md), оставьте `npm.cmd start` работающим. Готовые файлы: [конфигурация](../codecept.puppeteer.conf.ts), [тесты](../tests/codecept-puppeteer/login.spec.ts). Сравнение с исходным решением находится в [единой таблице](comparison.md).

CodeceptJS запускает сценарии через Puppeteer helper. Отдельные Mocha hooks из исходного набора не используются: helper запускает и закрывает браузер для каждого теста (`restart: true`). `chrome.channel: 'chrome'` выбирает установленный Chrome.

## 1. Установите зависимости

После `npm.cmd ci` пакеты уже установлены. При ручной настройке:

```powershell
npm.cmd install -D codeceptjs@4.2.10 puppeteer@26.1.0 tsx@4.23.15 js-yaml@4.1.1
```

`js-yaml@4.1.1` закреплён для совместимости helpers CodeceptJS 4.2.10: они ожидают default export, отсутствующий в ветке 5.x. Исходная Mocha сохраняет собственную зависимость 5.x. Сохраните `.puppeteerrc.json` с `skipDownload: true`: дополнительная загрузка Chrome не нужна.

## 2. Создайте конфигурацию

Файл `codecept.puppeteer.conf.ts`:

```typescript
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
```

Запускайте команды из корня проекта. Замена разделителя пути на `/` делает glob тестов совместимым с Windows. `waitForTimeout` задаётся в миллисекундах, аргумент `5` у `I.waitForText` — в секундах. Повторы сценариев отключены.

Сохраните [tsconfig.codecept.json](../tsconfig.codecept.json), [настройки типов набора](../tests/codecept-puppeteer/tsconfig.json) и [steps.d.ts](../tests/codecept-puppeteer/steps.d.ts). Тип `I` соответствует только выбранному helper.

`npm.cmd run build:codecept` компилирует конфигурации в `.cache/codeceptjs/`. Это необходимо для TypeScript 7: внутренний загрузчик `.ts`-конфигураций CodeceptJS 4.2.10 использует отсутствующий в этой версии `transpileModule`. Тесты остаются на TypeScript и загружаются через `tsx/esm`. Команды запуска ниже выполняют сборку автоматически; сгенерированные файлы не редактируют.

## 3. Напишите сценарии

Создайте `tests/codecept-puppeteer/login.spec.ts`. Пример T01:

```typescript
Feature('Форма входа — CodeceptJS + Puppeteer');

Scenario('T01: успешный вход', ({ I }) => {
  I.amOnPage('/');
  I.fillField('[data-testid="email"]', 'qa@example.test');
  I.fillField('[data-testid="password"]', 'Demo123!');
  I.click('[data-testid="submit"]');

  I.waitForVisible('[data-testid="status"]', 5);
  I.waitForText('Добро пожаловать, QA!', 5, '[data-testid="status"]');
  I.seeTextEquals('Добро пожаловать, QA!', '[data-testid="status"]');
  I.dontSeeElement('[data-testid="error"]');
});
```

В [полном файле](../tests/codecept-puppeteer/login.spec.ts) селекторы вынесены в константы и добавлены:

| Тест | Проверки |
| --- | --- |
| T02 | Неверный пароль → видимая ошибка с точным текстом; статус успеха скрыт |
| T03 | `/?delay=1500` → `submit[disabled]` → видимый статус обработки → точный текст успеха → кнопка доступна; ошибки нет |

`I.*` помещает шаги в очередь. `waitForText` ожидает появление текста, а `seeTextEquals` проверяет точное совпадение. Эти явные ожидания одинаковы во всех трёх наборах. Получаемые значения, например `await I.grabTextFrom(...)`, используют внутри `async`-сценария.

## 4. Запустите набор

```powershell
# Три сценария; в терминале виден каждый шаг
npm.cmd run test:codecept:puppeteer

# Один сценарий
npm.cmd run test:codecept:puppeteer -- --grep T01

# Открытое окно браузера
npm.cmd run test:codecept:puppeteer -- -p browser:show
```

Ожидается `3 passed`. Все три CodeceptJS-набора запускаются через `npm.cmd run test:codecept` — всего 9 тестов. Все решения проекта: `npm.cmd test` — 24 теста.

## 5. Разберите ошибку

В T01 измените только ожидаемый текст в `I.seeTextEquals` на `Добро пожаловать, ADMIN!`; сохраните правильный текст в `I.waitForText`. Запустите T01. Ошибка содержит ожидаемый и фактический текст, screenshot сохраняется в `artifacts/codecept-puppeteer/`.

В конфигурации включён screenshot при падении. Playwright Trace Viewer для этого набора не используется.

Верните исходное ожидание и повторите T01. Артефакты прошлых падений могут оставаться в папке: результат текущего запуска определяется выводом runner.

Справка: [CodeceptJS + Puppeteer](https://codecept.io/puppeteer), [TypeScript](https://codecept.io/typescript/), [плагин browser](https://codecept.io/debugging#browser-control).

