# Подготовка QA-окружения

## 1. Установите инструменты

- [Node.js](https://nodejs.org/en/download): ветка **24.x**, версия **24.22.1 или новее в этой ветке**; npm входит в установщик.
- [Google Chrome](https://www.google.com/chrome/): используется WebdriverIO, Cypress, Puppeteer и TestCafe.
- Откройте папку проекта в IDE и терминал PowerShell в корне проекта.

```powershell
node --version
npm.cmd --version
```

Команды `npm.cmd` / `npx.cmd` работают в PowerShell без изменения Execution Policy.

## 2. Установите зависимости и браузеры

```powershell
npm.cmd ci
npx.cmd cypress install
npx.cmd cypress verify
npx.cmd playwright install chromium
```

`npm ci` использует версии из `package-lock.json`. Явная команда `cypress install` нужна и тогда, когда npm пропускает install scripts. Playwright использует свой Chromium. WebdriverIO автоматически подбирает ChromeDriver при первом запуске.

Puppeteer запускает установленный Chrome через `channel: 'chrome'`; `.puppeteerrc.json` отключает загрузку дополнительного браузера. TestCafe находит Chrome по имени `chrome`. Браузерные зависимости этих двух решений отдельно устанавливать не нужно.

Общие зависимости TypeScript уже входят в проект. При настройке вручную:

```powershell
npm.cmd install -D typescript@7.0.2 tsx@4.23.15 @types/node@24.19.4
```

Сохраните готовые `tsconfig.json`, `tsconfig.app.json` и `tests/*/tsconfig.json`. Раздельные настройки типов предотвращают смешивание глобальных `expect` и `describe` разных инструментов.

Puppeteer + Mocha выполняет `.ts` через встроенную поддержку TypeScript в Node.js 24. TestCafe использует свой компилятор и отдельный `tests/testcafe/tsconfig.runtime.json`. Проверку типов для всех решений выполняет общая команда `typecheck`.

CodeceptJS 4.2.10 добавляет три самостоятельных набора: Playwright, Puppeteer и WebDriver helper. Их команды автоматически компилируют `codecept.*.conf.ts` через `tsconfig.codecept.json`, затем загружают `.ts`-тесты через `tsx/esm`. Это обходит несовместимость внутренней компиляции конфигураций CodeceptJS с TypeScript 7. Пакет `js-yaml@4.1.1` закреплён для helpers, которым нужен default export; ветка 5.x его не предоставляет.

## 3. Запустите страницу

Первый терминал:

```powershell
npm.cmd start
```

Откройте **http://127.0.0.1:4173**. Сервер должен работать во время выполнения тестов. Для остановки нажмите `Ctrl+C`.

| Параметр | Значение |
| --- | --- |
| Email | `qa@example.test` |
| Верный пароль | `Demo123!` |
| Неверный пароль | `wrong-password` |
| Успех | `Добро пожаловать, QA!` |
| Ошибка | `Неверный email или пароль.` |
| Задержка | Выбор на странице или `/?delay=1500`, `/?delay=3000` |
| Сброс | Перезагрузка страницы |

Элементы страницы доступны по следующим селекторам:

| Элемент | Селектор |
| --- | --- |
| Email | `[data-testid="email"]` |
| Пароль | `[data-testid="password"]` |
| Кнопка входа | `[data-testid="submit"]` |
| Задержка ответа | `[data-testid="delay"]` |
| Состояние входа | `[data-testid="status"]` |
| Сообщение об ошибке | `[data-testid="error"]` |

## 4. Проверьте окружение

Во втором терминале:

```powershell
npm.cmd run typecheck
npm.cmd test
```

`typecheck` проверяет типы TypeScript без запуска браузера. `test` последовательно запускает восемь наборов UI-тестов и останавливается при первом неуспешном наборе. Ожидается по три успешных теста в каждом — всего 24. Только три новых набора: `npm.cmd run test:codecept` — 9 тестов. Команды отдельного запуска находятся в [README](../README.md#команды).

## Если запуск не удался

| Симптом | Действие |
| --- | --- |
| `EBADENGINE` | Проверить `node --version`; нужна указанная ветка Node.js |
| `ECONNREFUSED` / страница недоступна | Запустить `npm.cmd start` в отдельном терминале |
| Порт 4173 занят | Остановить предыдущий сервер проекта через `Ctrl+C` |
| Cypress binary отсутствует | Выполнить `npx.cmd cypress install`, затем `npx.cmd cypress verify` |
| Playwright browser отсутствует | Выполнить `npx.cmd playwright install chromium` |
| Chrome не найден | Установить Chrome и повторить запуск |
| Не загружается ChromeDriver | Проверить доступ в интернет и повторить первый запуск WebdriverIO |
