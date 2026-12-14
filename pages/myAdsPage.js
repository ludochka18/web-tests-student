import { BasePage } from './basePage.js';
import { exactText } from '../helpers/testData.js';

export class MyAdsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="my-ads-title"]');
    this.cardTitles = page.locator('[data-marker="my-ad-card-title"]');
  }

  // Название карточки, текст которого совпадает с title полностью
  cardTitle(title) {
    return this.cardTitles.filter({ hasText: exactText(title) });
  }
}
