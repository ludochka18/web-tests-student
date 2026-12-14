import { BasePage } from './basePage.js';
import { PHOTO_PATH } from '../helpers/advertisements.js';

// Адрес запроса, которым форма создаёт объявление
const CREATE_AD_PATH = '/api/v1/advertisement';

function isCreateAdRequest(request) {
  return request.method() === 'POST' && new URL(request.url()).pathname === CREATE_AD_PATH;
}

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');

    this.titleInput = page.locator('[data-marker="title-input"]');
    this.titleError = page.locator('[data-marker="title-error"]');

    this.descriptionInput = page.locator('[data-marker="description-input"]');
    this.descriptionError = page.locator('[data-marker="description-error"]');

    this.priceField = page.locator('[data-marker="price-field"]');
    this.priceInput = page.locator('[data-marker="price-input"]');
    // Ошибка цены — любой элемент с data-marker, оканчивающимся на "-error", внутри поля цены
    this.priceError = this.priceField.locator('[data-marker$="-error"]');

    this.photoInput = page.locator('[data-marker="photo-input"]');
    this.photoGallery = page.locator('[data-marker="photo-gallery"]');
    this.photoError = page.locator('[data-marker="photo-error"]');

    this.quantitySection = page.locator('[data-marker="quantity-section"]');
    this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = page.locator('[data-marker="quantity-input"]');
    this.quantityError = this.quantitySection.locator('[data-marker$="-error"]');

    this.submitButton = page.locator('[data-marker="submit-button"]');
  }

  async open() {
    await super.open('/advertisements/create');
  }

  // Заполняет только переданные поля. Количество включает переключателем.
  async fillForm({ title, description, price, quantity }) {
    if (title !== undefined) await this.titleInput.fill(title);
    if (description !== undefined) await this.descriptionInput.fill(description);
    if (price !== undefined) await this.priceInput.fill(String(price));

    if (quantity !== undefined) {
      await this.quantityToggle.click();
      await this.quantityInput.fill(String(quantity));
    }
  }

  // Прикладывает фото и ждёт, пока превью появится в галерее
  async uploadPhoto(filePath = PHOTO_PATH) {
    await this.photoInput.setInputFiles(filePath);
    await this.photoGallery.locator('img').first().waitFor();
  }

  async submit() {
    await this.submitButton.click();
  }

  // Публикует объявление и возвращает ответ сервера на запрос создания
    // Публикует объявление и возвращает статус и тело ответа сервера на запрос создания
  async publish() {
    const responsePromise = this.page.waitForResponse((response) => isCreateAdRequest(response.request()));
    await this.submit();
    const response = await responsePromise;
    return { status: response.status(), body: await response.json() };
  }

  // Начинает записывать запросы создания объявления. Возвращает массив, который пополняется сам.
  watchCreateRequests() {
    const requests = [];
    this.page.on('request', (request) => {
      if (isCreateAdRequest(request)) requests.push(request.url());
    });
    return requests;
  }
}
