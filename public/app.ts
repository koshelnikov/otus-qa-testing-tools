const form = document.querySelector<HTMLFormElement>('#login-form')!;
const emailInput = document.querySelector<HTMLInputElement>('#email')!;
const passwordInput = document.querySelector<HTMLInputElement>('#password')!;
const delaySelect = document.querySelector<HTMLSelectElement>('#delay')!;
const submitButton = document.querySelector<HTMLButtonElement>('[data-testid="submit"]')!;
const statusMessage = document.querySelector<HTMLParagraphElement>('#status')!;
const errorMessage = document.querySelector<HTMLParagraphElement>('#error')!;

const requestedDelay = new URLSearchParams(location.search).get('delay');
if (requestedDelay && ['0', '1500', '3000'].includes(requestedDelay)) {
  delaySelect.value = requestedDelay;
}

form.addEventListener('submit', async (event: SubmitEvent) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const credentialsAreValid = emailInput.value.trim() === 'qa@example.test'
    && passwordInput.value === 'Demo123!';
  const delay = Number(delaySelect.value);

  errorMessage.hidden = true;
  errorMessage.textContent = '';
  statusMessage.hidden = false;
  statusMessage.dataset.state = 'loading';
  statusMessage.textContent = 'Проверяем данные…';
  submitButton.disabled = true;
  delaySelect.disabled = true;
  form.setAttribute('aria-busy', 'true');

  await new Promise<void>((resolve) => setTimeout(resolve, delay));

  if (credentialsAreValid) {
    statusMessage.dataset.state = 'success';
    statusMessage.textContent = 'Добро пожаловать, QA!';
  } else {
    statusMessage.hidden = true;
    statusMessage.textContent = '';
    errorMessage.hidden = false;
    errorMessage.textContent = 'Неверный email или пароль.';
  }

  submitButton.disabled = false;
  delaySelect.disabled = false;
  form.setAttribute('aria-busy', 'false');
});

export {};
