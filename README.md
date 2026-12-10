# UI Testing Lab

Учебный проект по UI-автоматизации на TypeScript. На одной локальной странице реализованы 24 теста: по три в восьми отдельных решениях. Пять исходных наборов — WebdriverIO, Cypress, Playwright Test, Puppeteer + Mocha, TestCafe; ещё три — CodeceptJS с helpers Playwright, Puppeteer и WebDriver (через WebdriverIO).

## Презентация

[Обзор инструментов UI-тестирования](presentation.html) — самостоятельный HTML-файл на основе исходного PDF с уточнёнными сравнениями и ссылками на документацию. Откройте его в браузере двойным щелчком. При работающем сервере доступен адрес **http://127.0.0.1:4173/presentation**.

Переключение: `←` / `→`, `PageUp` / `PageDown`, `Home` / `End`. Клавиша `F` включает полный экран, `O` — все слайды. Кнопка «Печать» выводит каждый слайд на отдельную страницу. Интернет нужен только для перехода к внешним источникам.

Тексты и оформление: `presentation/template.html`. Навигация: `presentation/navigation.ts`. После изменения исходников выполните `npm.cmd run build:presentation`. Готовый `presentation.html` работает без установки зависимостей. В презентации есть сравнение исходного кода с тремя CodeceptJS-вариантами. Selenium представлен только в обзоре.

## Быстрый запуск

Windows / PowerShell, Node.js **24.x от 24.22.1**, установленный Google Chrome. Все команды выполняются из корня проекта.

```powershell
npm.cmd ci
npx.cmd cypress install
npx.cmd cypress verify
npx.cmd playwright install chromium
npm.cmd start
```

Страница: **http://127.0.0.1:4173**. Оставьте первый терминал открытым. Во втором:

```powershell
npm.cmd run typecheck
npm.cmd test
```

Ожидается: **по 3 успешных теста в каждом из восьми наборов — всего 24**. Первая установка и первый запуск WebdriverIO требуют интернета для загрузки зависимостей, браузеров и драйверов. Puppeteer и TestCafe используют установленный Chrome; отдельная загрузка браузера для них не нужна.

## Инструкции для QA

1. [Окружение, запуск страницы и тестовые данные](docs/setup.md).
2. [WebdriverIO + Mocha: установка → конфигурация → тесты → запуск](docs/webdriverio.md).
3. [Cypress: установка → конфигурация → тесты → запуск](docs/cypress.md).
4. [Playwright Test: установка → конфигурация → тесты → запуск](docs/playwright.md).
5. [Puppeteer + Mocha: установка → конфигурация → тесты → запуск](docs/puppeteer.md).
6. [TestCafe: установка → конфигурация → тесты → запуск](docs/testcafe.md).
7. [CodeceptJS + Playwright: установка → конфигурация → тесты → запуск](docs/codecept-playwright.md).
8. [CodeceptJS + Puppeteer: установка → конфигурация → тесты → запуск](docs/codecept-puppeteer.md).
9. [CodeceptJS + WebDriver (WebdriverIO): установка → конфигурация → тесты → запуск](docs/codecept-webdriver.md).
10. [Единое сравнение восьми решений и выбор Playwright Test](docs/comparison.md).

В репозитории находятся готовые конфигурации и тесты. В инструкциях приведены шаги их создания, команды запуска и ожидаемые результаты. После `npm ci` повторная установка пакетов не нужна.

## Общие сценарии

| ID | Проверка | Ожидаемый результат |
| --- | --- | --- |
| T01 | `qa@example.test` / `Demo123!` | `Добро пожаловать, QA!`, ошибки нет |
| T02 | `qa@example.test` / `wrong-password` | `Неверный email или пароль.`, сообщения об успехе нет |
| T03 | Верные данные, `/?delay=1500` | Кнопка заблокирована → `Проверяем данные…` → успешный вход → кнопка доступна |

Вход имитируется в браузере. Это UI-тесты; серверную авторизацию они не проверяют. Перезагрузка страницы сбрасывает состояние.

## Команды

| Задача | Команда |
| --- | --- |
| Страница | `npm.cmd start` |
| Проверка TypeScript | `npm.cmd run typecheck` |
| Все 24 теста последовательно | `npm.cmd test` |
| WebdriverIO, headless | `npm.cmd run test:wdio` |
| Cypress, headless / окно / интерактивно | `npm.cmd run test:cypress` / `npm.cmd run test:cypress:headed` / `npm.cmd run test:cypress:open` |
| Playwright, headless / окно / UI Mode | `npm.cmd run test:playwright` / `npm.cmd run test:playwright:headed` / `npm.cmd run test:playwright:ui` |
| HTML-отчёт Playwright | `npm.cmd run report:playwright` |
| Успешный T03 с записью trace Playwright | `npm.cmd run demo:playwright:trace` |
| Запись черновика теста Playwright по действиям в браузере | `npm.cmd run codegen:playwright` |
| Puppeteer + Mocha, headless | `npm.cmd run test:puppeteer` |
| TestCafe, headless / окно | `npm.cmd run test:testcafe` / `npm.cmd run test:testcafe:headed` |
| CodeceptJS + Playwright | `npm.cmd run test:codecept:playwright` |
| CodeceptJS + Puppeteer | `npm.cmd run test:codecept:puppeteer` |
| CodeceptJS + WebDriver (WebdriverIO) | `npm.cmd run test:codecept:webdriver` |
| Только 9 тестов CodeceptJS | `npm.cmd run test:codecept` |
| Сборка конфигураций CodeceptJS | `npm.cmd run build:codecept` |

Режим с окном WebdriverIO и Puppeteer, а также запуск одного теста описаны в соответствующих инструкциях. Артефакты записываются в `artifacts/` и не входят в Git.

Для окна браузера в любом CodeceptJS-наборе добавьте `-- -p browser:show`, для одного сценария — `-- --grep T01`. Команды автоматически собирают TypeScript-конфигурации в `.cache/codeceptjs/`.

CodeceptJS использует библиотеки Playwright, Puppeteer и WebdriverIO через helpers; исходные runner и конфигурации этих наборов не подключаются. В CodeceptJS 4 нет встроенного Cypress helper, а TestCafe helper удалён. [Единая таблица сравнения](docs/comparison.md).

