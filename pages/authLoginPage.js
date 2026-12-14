import { BasePage } from './basePage.js';

// Отдельная страница входа /auth/login (не всплывающее окно)
export class AuthLoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Вход в аккаунт' });
  }
}
