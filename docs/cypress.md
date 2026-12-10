# Cypress

Выполните [подготовку окружения](setup.md) и оставьте страницу запущенной. Готовые файлы: [конфигурация](../cypress.config.ts), [тесты](../tests/cypress/login.cy.ts).

## 1. Установите зависимости

После общего `npm ci` пакет уже установлен. Для настройки вручную:

```powershell
npm.cmd install -D cypress@16.5.1
npx.cmd cypress install
npx.cmd cypress verify
```

## 2. Настройте запуск

Настройки запуска находятся в `cypress.config.ts`. При самостоятельной настройке создайте этот файл:

```typescript
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:4173',
    specPattern: 'tests/cypress/**/*.cy.ts',
    supportFile: false,
    fixturesFolder: false,
    testIsolation: true,
  },
  defaultCommandTimeout: 5_000,
  viewportWidth: 1280,
  viewportHeight: 800,
  retries: 0,
  video: false,
  screenshotOnRunFailure: true,
  screenshotsFolder: 'artifacts/cypress/screenshots',
});
```

Для тестов используйте готовый `tests/cypress/tsconfig.json` с `types: ["node", "cypress"]`.

## 3. Напишите тесты

Тесты находятся в `tests/cypress/login.cy.ts`. Начните с успешного входа:

```typescript
describe('Форма входа', () => {
  it('T01: успешный вход', () => {
    cy.visit('/');
    cy.get('[data-testid="email"]').type('qa@example.test');
    cy.get('[data-testid="password"]').type('Demo123!');
    cy.get('[data-testid="submit"]').click();

    cy.get('[data-testid="status"]').should('be.visible').and('have.text', 'Добро пожаловать, QA!');
    cy.get('[data-testid="error"]').should('not.be.visible');
  });
});
```

`describe` объединяет тесты в группу, `it` описывает отдельный тест. Добавьте ещё два `it` в тот же `describe`; сверяйтесь с [полным файлом](../tests/cypress/login.cy.ts). Проверяйте видимость сообщения через `should('be.visible')`:

| Тест | Изменение и проверки |
| --- | --- |
| T02 | Пароль `wrong-password`; `error` → `should('have.text', 'Неверный email или пароль.')`; `status` скрыт |
| T03 | URL `/?delay=1500`; `submit` → `should('be.disabled')`, `status` → `Проверяем данные…`, затем → `Добро пожаловать, QA!`, `submit` → `should('be.enabled')`, `error` скрыт |

В callback `it` не добавляйте `async`: команды `cy.*` ставятся в очередь Cypress. `should()` повторяет проверку до её успеха или истечения таймаута; фиксированный `cy.wait(1500)` не нужен.

## 4. Запустите тесты

```powershell
# Три теста, headless
npm.cmd run test:cypress

# С открытым браузером
npm.cmd run test:cypress:headed

# Только файл
npm.cmd run test:cypress -- --spec tests/cypress/login.cy.ts

# Интерактивный режим: выбрать login.cy.ts
npm.cmd run test:cypress:open
```

Для запуска **одного теста** временно замените его `it(...)` на `it.only(...)`, затем выполните `npm.cmd run test:cypress`. Перед запуском полного набора верните `it`: оставленный `it.only` исключает остальные тесты из выполнения.

При запуске полного набора ожидается `3 passing` в терминале. В интерактивном режиме выберите шаг в Command Log, чтобы изучить состояние страницы на этом шаге.

## 5. Разберите ошибку проверки

В **T01** замените ожидаемый текст `Добро пожаловать, QA!` на `Добро пожаловать, ADMIN!`. Запустите полный набор: T01 падает, T02 и T03 проходят. Изучите ожидаемый и фактический текст в assertion error, затем откройте screenshot из `artifacts/cypress/screenshots/`.

Откройте тот же spec через `npm.cmd run test:cypress:open` и выберите упавший шаг. На странице осталось приветствие `QA`, а тест ожидает `ADMIN`. Верните исходный текст проверки и запустите набор заново: все три теста должны пройти.

Справка: [конфигурация](https://docs.cypress.io/app/references/configuration), [повторяемые проверки](https://docs.cypress.io/app/core-concepts/retry-ability), [Open Mode](https://docs.cypress.io/app/core-concepts/open-mode).
