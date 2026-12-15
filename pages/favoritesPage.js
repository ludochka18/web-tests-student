import { BasePage } from './basePage.js';
import { AdCard } from './adCard.js';

// Страница «Избранное»
export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    // Карточки ищем только в сетке избранного, чтобы не перепутать с карточками каталога
    this.grid = page.locator('[data-marker="favorites-grid"]');
    this.cards = this.grid.locator('[data-marker="advertisement-card"]');
    // У сообщения нет data-marker, ищем по тексту
    this.emptyMessage = page.getByText('В избранном пока пусто');
  }

  card(title) {
    return new AdCard(this.page, title, this.grid);
  }

  async search(text) {
    await this.searchInput.fill(text);
  }

  async clearSearch() {
    await this.searchInput.fill('');
  }

  async reload() {
    await this.page.reload();
  }
}
