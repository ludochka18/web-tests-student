import { expect } from '@playwright/test';
import { BASE_URL } from '../configs/environment.js';

// Входит через API и возвращает сессию: пользователя и токен
export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', {
    data: { email: credentials.email, password: credentials.password },
  });

  expect(response.status(), 'Вход через API не удался').toBe(200);

  const { user, token } = await response.json();
  return { user, token };
}

// Кладёт сессию в localStorage браузера и открывает главную
export async function applyAuthToLocalStorage(page, auth) {
  const origin = new URL(BASE_URL).origin;

  await page.addInitScript(({ user, token, origin }) => {
    if (window.location.origin !== origin) return;

    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }, { ...auth, origin });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
