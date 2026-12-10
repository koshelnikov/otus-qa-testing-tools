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

test('T02: неверный пароль', async t => {
  await t
    .typeText(email, 'qa@example.test')
    .typeText(password, 'wrong-password')
    .click(submit)
    .expect(error.visible).ok()
    .expect(error.innerText).eql('Неверный email или пароль.')
    .expect(status.visible).notOk();
});

test('T03: вход с задержкой', async t => {
  await t
    .navigateTo('http://127.0.0.1:4173/?delay=1500')
    .typeText(email, 'qa@example.test')
    .typeText(password, 'Demo123!')
    .click(submit)
    .expect(submit.hasAttribute('disabled')).ok()
    .expect(status.visible).ok()
    .expect(status.innerText).eql('Проверяем данные…')
    .expect(status.innerText).eql('Добро пожаловать, QA!')
    .expect(submit.hasAttribute('disabled')).notOk()
    .expect(error.visible).notOk();
});
