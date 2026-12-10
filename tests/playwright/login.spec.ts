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

test('T02: неверный пароль', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email', { exact: true }).fill('qa@example.test');
  await page.getByLabel('Пароль', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Войти', exact: true }).click();

  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveText('Неверный email или пароль.');
  await expect(page.getByRole('status')).toBeHidden();
});

test('T03: вход с задержкой', async ({ page }) => {
  await page.goto('/?delay=1500');
  await page.getByLabel('Email', { exact: true }).fill('qa@example.test');
  await page.getByLabel('Пароль', { exact: true }).fill('Demo123!');
  const submit = page.getByRole('button', { name: 'Войти', exact: true });
  await submit.click();

  await expect(submit).toBeDisabled();
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Проверяем данные…');
  await expect(page.getByRole('status')).toHaveText('Добро пожаловать, QA!');
  await expect(submit).toBeEnabled();
  await expect(page.getByRole('alert')).toBeHidden();
});
