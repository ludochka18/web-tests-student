import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  emailText(email) {
    return this.page.getByText(email, { exact: true });
  }
}
