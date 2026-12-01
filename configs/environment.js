// Читаем .env, если он есть. Без него гостевые тесты всё равно запустятся.
try {
  process.loadEnvFile();
} catch {
  // файла .env нет — это нормально для гостевых тестов
}

export const BASE_URL = process.env.BASE_URL || 'https://testboard.avito.com';

// Email и пароль нужны только для входа через API
export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;

  if (!email || !password) {
    throw new Error('Заполните E2E_USER_EMAIL и E2E_USER_PASSWORD в файле .env');
  }

  return { email, password };
}
