import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
    // Сердечко в шапке для гостя
    this.favoritesLinkGuest = page.locator('[data-marker="favorites-link-guest"]');
  }

  async open() {
    await super.open('/');
  }

  async openLoginForm() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }

  // Открывает избранное гостя через сердечко в шапке и ждёт, пока адрес сменится на /favorites.
  // Без этого ожидания следующий шаг может выполниться ещё на старой странице.
  async openFavorites() {
    await this.favoritesLinkGuest.click();
    await this.page.waitForURL(/\/favorites/);
  }

  // «Мои объявления» находятся в меню пользователя
  async openMyAds() {
    await this.userMenuButton.click();
    await this.myAdsLink.click();
  }
}
