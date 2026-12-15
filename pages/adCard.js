import { exactText } from '../helpers/testData.js';

// Карточка объявления в каталоге или в избранном. Ищется по точному названию.
// scope — где искать карточку: вся страница или конкретный блок (например, сетка избранного).
export class AdCard {
  constructor(page, title, scope = page) {
    this.root = scope.locator('[data-marker="advertisement-card"]').filter({
      has: page.locator('[data-marker="ad-card-title"]', { hasText: exactText(title) }),
    });
    this.title = this.root.locator('[data-marker="ad-card-title"]');
    // Ссылка на объявление: в адресе лежит его ID — /advertisements/<id>
    this.link = this.root.locator('a[href^="/advertisements/"]');
    this.favoriteButton = this.root.locator('[data-marker="favorite-button"]');
  }

  async toggleFavorite() {
    await this.favoriteButton.click();
  }
}
