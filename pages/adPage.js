import { BasePage } from './basePage.js';

// Страница одного объявления
export class AdPage extends BasePage {
  constructor(page) {
    super(page);
    this.root = page.locator('[data-marker="ad-detail-page"]');
    this.title = page.locator('[data-marker="ad-title"]');
    this.description = page.locator('[data-marker="ad-description"]');
    this.price = page.locator('[data-marker="ad-price"]');
    // Количество: элемент, в data-marker которого есть слово quantity
    this.quantity = this.root.locator('[data-marker*="quantity"]').first();
    // У фото нет data-marker, берём первую картинку на странице объявления
    this.photo = this.root.locator('img').first();
  }

  // Ширина загруженной картинки. 0 — картинка не загрузилась
  async photoNaturalWidth() {
    return this.photo.evaluate((img) => img.naturalWidth);
  }
}
