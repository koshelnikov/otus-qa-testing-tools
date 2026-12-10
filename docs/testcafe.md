# TestCafe

Выполните [подготовку окружения](setup.md) и оставьте страницу запущенной. Готовые файлы: [конфигурация](../.testcaferc.json), [тесты](../tests/testcafe/login.spec.ts).

## 1. Установите зависимости

После общего `npm ci` пакет уже установлен. Для настройки вручную:

```powershell
npm.cmd install -D testcafe@3.7.9
```

TestCafe включает runner, assertions и типы. Для примеров нужен установленный Google Chrome.

## 2. Настройте запуск

Создайте `.testcaferc.json`:

```json
{
  "src": ["tests/testcafe/**/*.spec.ts"],
  "browsers": ["chrome:headless"],
  "hostname": "127.0.0.1",
  "concurrency": 1,
  "selectorTimeout": 5000,
  "assertionTimeout": 5000,
  "testExecutionTimeout": 15000,
  "quarantineMode": false,
  "reporter": "spec",
  "screenshots": {
    "path": "artifacts/testcafe/screenshots",
    "takeOnFails": true,
    "fullPage": true
  },
  "compilerOptions": {
    "typescript": {
      "configPath": "tests/testcafe/tsconfig.runtime.json"
    }
  }
}
```

Создайте `tests/testcafe/tsconfig.runtime.json` для встроенного компилятора TestCafe:

```json
{
  "compilerOptions": {
    "lib": ["ES2022", "DOM"],
    "types": ["testcafe"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

TestCafe сам задаёт `target`, `module` и `moduleResolution`, поэтому в runtime-конфиге они отсутствуют. Не добавляйте `noEmit: true`: runner должен скомпилировать тесты. Отдельный [tsconfig.json](../tests/testcafe/tsconfig.json) используется общей командой `typecheck` и ничего не генерирует.

В `package.json` команда `test:testcafe` содержит `testcafe`; конфигурация подхватывается автоматически. В Chrome используется Native Automation через CDP.

## 3. Напишите тесты

Создайте `tests/testcafe/login.spec.ts`. Начните с успешного входа:

```typescript
import { Selector } from 'testcafe';

const email = Selector('[data-testid="email"]');
const password = Selector('[data-testid="password"]');
const submit = Selector('[data-testid="submit"]');
const status = Selector('[data-testid="status"]');
const error = Selector('[data-testid="error"]');

fixture('Форма входа')
  .page('http://127.0.0.1:4173/')
  .beforeEach(async t => {
    await t.resizeWindow(1280, 800);
  });

test('T01: успешный вход', async t => {
  await t
    .typeText(email, 'qa@example.test')
    .typeText(password, 'Demo123!')
    .click(submit)
    .expect(status.visible).ok()
    .expect(status.innerText).eql('Добро пожаловать, QA!')
    .expect(error.visible).notOk();
});
```

`fixture` объединяет тесты и задаёт стартовую страницу; `test` описывает сценарий; `t` управляет действиями и проверками. Runner открывает стартовую страницу перед каждым тестом.

`t.expect(status.innerText)` повторно получает текст до успеха или таймаута — это Smart Assertion Query Mechanism. Не пишите `t.expect(await status.innerText)`: предварительный `await` превращает запрос в одно полученное значение, которое уже не обновляется при повторе проверки.

Добавьте ещё два `test`; сверяйтесь с [полным файлом](../tests/testcafe/login.spec.ts):

| Тест | Изменение и проверки |
| --- | --- |
| T02 | Пароль `wrong-password`; `error.visible` → `ok()`, `error.innerText` → текст ошибки, `status.visible` → `notOk()` |
| T03 | `t.navigateTo('http://127.0.0.1:4173/?delay=1500')`; `submit.hasAttribute('disabled')` → `ok()`, видимый `status` → `Проверяем данные…`, затем → `Добро пожаловать, QA!`, `disabled` → `notOk()`, ошибка скрыта |

Фиксированный `t.wait(1500)` не нужен. Таймауты ограничивают ожидание условия, а не задают обязательную длительность паузы.

## 4. Запустите тесты

```powershell
# Три теста, headless
npm.cmd run test:testcafe

# Только T01
npm.cmd run test:testcafe -- --test-grep T01

# С открытым браузером
npm.cmd run test:testcafe:headed
```

Ожидается `3 passed` в терминале. В режиме с окном аргумент `chrome` переопределяет `chrome:headless` из конфига; сообщение о переопределении нормально.

## 5. Разберите ошибку проверки

В **T01** замените ожидаемый текст `Добро пожаловать, QA!` на `Добро пожаловать, ADMIN!`. Выполните `npm.cmd run test:testcafe -- --test-grep T01`.

После истечения `assertionTimeout` тест падает. Сравните ожидаемый и фактический текст в терминале, затем откройте screenshot из `artifacts/testcafe/screenshots/`. Его сохраняет настройка `takeOnFails`; отдельный hook не нужен. Верните исходный текст и повторите T01.

Справка: [конфигурация](https://testcafe.io/documentation/402638/reference/configuration-file), [TypeScript](https://testcafe.io/documentation/402824/guides/intermediate-guides/typescript-and-coffeescript), [ожидания и assertions](https://testcafe.io/documentation/402827/guides/advanced-guides/built-in-wait-mechanisms). [Общее сравнение решений](comparison.md).
