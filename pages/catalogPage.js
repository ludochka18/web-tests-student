import { BasePage } from './basePage.js';
import { exactText } from '../helpers/testData.js';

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
    return this.cards.filter({
      has: this.page.locator('[data-marker="ad-card-title"]', { hasText: exactText(title) }),
    });
  }

  cardTitle(title) {
    return this.card(title).locator('[data-marker="ad-card-title"]');
  }

  async openCard(title) {
    await this.cardTitle(title).click();
  }
}
