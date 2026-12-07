class SubscriptionRequest {
  constructor(login, password, cardNumber, plan, consent) {
    this.login = login;
    this.password = password;
    this.cardNumber = cardNumber;
    this.plan = plan;
    this.consent = consent;
  }

  printFormatted() {
    console.log(
      `\nЛогин          : ${this.login}\n` +
      `Пароль         : ${this.password}\n` +
      `Номер карты    : ${this.cardNumber}\n` +
      `Тариф          : ${this.plan}\n` +
      `Согласие       : ${this.consent ? 'Да' : 'Нет'}\n` +
      `Время отправки : ${new Date().toLocaleString('ru-RU')}\n`
    );
  }
}

const form = document.getElementById('authForm');
const formStatus = document.getElementById('formStatus');
const submitButton = form.querySelector('button[type="submit"]');
const login = document.getElementById('login');
const password = document.getElementById('password');
const card = document.getElementById('card');
const plan = document.getElementById('plan');
const consent = document.getElementById('consent');

function showHint(field, message) {
  const hint = document.getElementById(field.getAttribute('aria-describedby'));
  hint.textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return message === '';
}

function validateLogin() {
  const valid = login.value.trim().length >= login.minLength;
  return showHint(login, valid ? '' : 'Позывной должен содержать минимум 3 символа.');
}

function validatePassword() {
  const valid = password.value.length >= password.minLength;
  return showHint(password, valid ? '' : 'Секретный код должен содержать минимум 6 символов.');
}

function cardNumber() {
  return card.value.replace(/\s+/g, '');
}

function validateCard() {
  const valid = /^\d{16}$/.test(cardNumber());
  return showHint(card, valid ? '' : 'Номер карты должен состоять ровно из 16 цифр.');
}

function validateConsent() {
  return showHint(consent, consent.checked ? '' : 'Подтвердите согласие для отправки.');
}

function showStatus(message, state) {
  formStatus.textContent = message;
  formStatus.classList.add('form__status--visible');
  formStatus.classList.toggle('form__status--error', state === 'error');
  formStatus.classList.toggle('form__status--success', state === 'success');
}

login.addEventListener('input', validateLogin);
password.addEventListener('input', validatePassword);
card.addEventListener('input', validateCard);
consent.addEventListener('change', validateConsent);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled) {
    return;
  }

  const validFields = [validateLogin(), validatePassword(), validateCard(), validateConsent()];
  if (validFields.includes(false)) {
    showStatus('Исправьте отмеченные поля.', 'error');
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  const request = new SubscriptionRequest(
    login.value.trim(),
    password.value,
    cardNumber(),
    plan.value,
    consent.checked
  );

  submitButton.disabled = true;
  showStatus('Отправляем заявку…');

  try {
    const response = await fetch('http://127.0.0.1:8000/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!response.ok) {
      throw new Error('Ошибка HTTP ' + response.status);
    }

    request.printFormatted();
    showStatus('Заявка отправлена.', 'success');
  } catch {
    showStatus('Не удалось отправить заявку. Проверьте, запущен ли сервер.', 'error');
  } finally {
    submitButton.disabled = false;
  }
});

submitButton.disabled = false;
