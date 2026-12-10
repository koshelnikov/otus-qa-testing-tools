Feature('Форма входа — CodeceptJS + Playwright');

const email = '[data-testid="email"]';
const password = '[data-testid="password"]';
const submit = '[data-testid="submit"]';
const status = '[data-testid="status"]';
const error = '[data-testid="error"]';

Scenario('T01: успешный вход', ({ I }) => {
  I.amOnPage('/');
  I.fillField(email, 'qa@example.test');
  I.fillField(password, 'Demo123!');
  I.click(submit);

  I.waitForVisible(status, 5);
  I.waitForText('Добро пожаловать, QA!', 5, status);
  I.seeTextEquals('Добро пожаловать, QA!', status);
  I.dontSeeElement(error);
});

Scenario('T02: неверный пароль', ({ I }) => {
  I.amOnPage('/');
  I.fillField(email, 'qa@example.test');
  I.fillField(password, 'wrong-password');
  I.click(submit);

  I.waitForVisible(error, 5);
  I.waitForText('Неверный email или пароль.', 5, error);
  I.seeTextEquals('Неверный email или пароль.', error);
  I.dontSeeElement(status);
});

Scenario('T03: вход с задержкой', ({ I }) => {
  I.amOnPage('/?delay=1500');
  I.fillField(email, 'qa@example.test');
  I.fillField(password, 'Demo123!');
  I.click(submit);

  I.waitForElement(submit + '[disabled]', 5);
  I.waitForVisible(status, 5);
  I.waitForText('Проверяем данные…', 5, status);
  I.seeTextEquals('Проверяем данные…', status);
  I.waitForText('Добро пожаловать, QA!', 5, status);
  I.seeTextEquals('Добро пожаловать, QA!', status);
  I.waitForEnabled(submit, 5);
  I.dontSeeElement(error);
});

