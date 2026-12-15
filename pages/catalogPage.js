import { BasePage } from './basePage.js';
import { AdCard } from './adCard.js';

// Каталог объявлений на главной странице
export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/');
  }

  async search(text) {
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }

  // Карточка, у которой название совпадает с title полностью
  card(title) {
    return new AdCard(this.page, title);
  }

  cardTitle(title) {
    return this.card(title).title;
  }

  async openCard(title) {
    await this.cardTitle(title).click();
  }

  // Находит объявление поиском и добавляет его в избранное.
  // Ждёт, пока сердечко станет выбранным, чтобы следующий шаг теста не опередил сайт.
  async addToFavorites(title) {
    await this.search(title);
    const card = this.card(title);
    await card.toggleFavorite();
    await card.root.locator('[data-marker="favorite-button"][data-favorited="true"]').waitFor();
  }
}
