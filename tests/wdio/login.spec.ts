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

  it('T02: неверный пароль', async () => {
    await browser.url('/');
    await $('[data-testid="email"]').setValue('qa@example.test');
    await $('[data-testid="password"]').setValue('wrong-password');
    await $('[data-testid="submit"]').click();

    await expect($('[data-testid="error"]')).toBeDisplayed();
    await expect($('[data-testid="error"]')).toHaveText('Неверный email или пароль.');
    await expect($('[data-testid="status"]')).not.toBeDisplayed();
  });

  it('T03: вход с задержкой', async () => {
    await browser.url('/?delay=1500');
    await $('[data-testid="email"]').setValue('qa@example.test');
    await $('[data-testid="password"]').setValue('Demo123!');
    const submit = $('[data-testid="submit"]');
    await submit.click();

    await expect(submit).toBeDisabled();
    await expect($('[data-testid="status"]')).toBeDisplayed();
    await expect($('[data-testid="status"]')).toHaveText('Проверяем данные…');
    await expect($('[data-testid="status"]')).toHaveText('Добро пожаловать, QA!');
    await expect(submit).toBeEnabled();
    await expect($('[data-testid="error"]')).not.toBeDisplayed();
  });
});
