// файл с четырьмя негативными тестами
import { test, expect } from '../../fixtures/ads.fixture.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { AuthLoginPage } from '../../pages/authLoginPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdsPage } from '../../pages/myAdsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdPage } from '../../pages/adPage.js';
import { pricePattern } from '../../helpers/testData.js';

test.describe('Публикация объявления', () => {
      test('опубликованное объявление видно в «Моих объявлениях», в поиске и в карточке', async ({ authedPage, adData, adCleanup }) => {
    // Arrange
    const ad = adData({ price: 1500, quantity: 7 });
    const createAdPage = new CreateAdPage(authedPage);
    const mainPage = new MainPage(authedPage);
    const myAdsPage = new MyAdsPage(authedPage);
    const catalogPage = new CatalogPage(authedPage);
    const adPage = new AdPage(authedPage);
    await createAdPage.open();
    await createAdPage.fillForm(ad);
    await createAdPage.uploadPhoto();

    // Act: публикуем и сразу сохраняем ID для удаления после теста
    const { status, body: created } = await createAdPage.publish();
    if (created?.id) adCleanup.trackId(created.id);

    // Assert: сервер создал объявление
    expect(status, `Сервер не создал объявление: ${JSON.stringify(created)}`).toBe(201);

    // Assert: объявление есть в «Моих объявлениях»
    await mainPage.openMyAds();
    await expect(myAdsPage.cardTitle(ad.title), `В «Моих объявлениях» нет «${ad.title}»`).toBeVisible();

    // Assert: объявление находится поиском в каталоге
    await catalogPage.open();
    await catalogPage.search(ad.title);
    await expect(catalogPage.cardTitle(ad.title), `В выдаче поиска нет «${ad.title}»`).toBeVisible();

    // Assert: в карточке те же данные и есть фото
    await catalogPage.openCard(ad.title);
    await expect(adPage.title).toHaveText(ad.title);
    await expect(adPage.description).toHaveText(ad.description);
    await expect(adPage.price).toHaveText(pricePattern(ad.price));
    await expect(adPage.quantity, 'Количество в карточке').toContainText(new RegExp(`\\b${ad.quantity}\\b`));
    await expect(adPage.photo, 'Фото в карточке').toBeVisible();
    await expect
      .poll(() => adPage.photoNaturalWidth(), { message: 'Фото в карточке должно загрузиться' })
      .toBeGreaterThan(0);
  });
  test('пустая форма остаётся открытой и показывает три ошибки', async ({ authedPage }) => {
    // Arrange
    const createAdPage = new CreateAdPage(authedPage);
    await createAdPage.open();

    // Act
    await createAdPage.submit();

    // Assert
    await expect(authedPage, 'Форма должна остаться открытой').toHaveURL(/\/advertisements\/create/);
    await expect(createAdPage.form).toBeVisible();
    await expect(createAdPage.titleError).toHaveText('Введите название объявления');
    await expect(createAdPage.descriptionError).toHaveText('Добавьте описание');
    await expect(createAdPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  });

  test('цена 1 000 001 ₽ не даёт опубликовать объявление', async ({ authedPage, adData }) => {
    // Arrange
    const ad = adData({ price: 1000001, quantity: undefined });
    const createAdPage = new CreateAdPage(authedPage);
    const createRequests = createAdPage.watchCreateRequests();
    await createAdPage.open();
    await createAdPage.fillForm(ad);
    await createAdPage.uploadPhoto();

    // Act
    await createAdPage.submit();

    // Assert
    await expect(createAdPage.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
    await expect(createAdPage.titleInput).toHaveValue(ad.title);
    await expect(createAdPage.descriptionInput).toHaveValue(ad.description);
    await expect(createAdPage.priceInput).toHaveValue(/^1\s?000\s?001$/);
    expect(createRequests, 'Запрос на создание объявления не должен отправляться').toHaveLength(0);
  });

  test('количество 101 не даёт опубликовать объявление', async ({ authedPage, adData }) => {
    // Arrange
    const ad = adData({ price: 1500, quantity: 101 });
    const createAdPage = new CreateAdPage(authedPage);
    const createRequests = createAdPage.watchCreateRequests();
    await createAdPage.open();
    await createAdPage.fillForm(ad);
    await createAdPage.uploadPhoto();

    // Act
    await createAdPage.submit();

    // Assert
    await expect(createAdPage.quantityError).toHaveText('Количество не должно превышать 100');
    await expect(createAdPage.titleInput).toHaveValue(ad.title);
    await expect(createAdPage.descriptionInput).toHaveValue(ad.description);
    await expect(createAdPage.priceInput).toHaveValue(/^1\s?500$/);
    await expect(createAdPage.quantityInput).toHaveValue('101');
    expect(createRequests, 'Запрос на создание объявления не должен отправляться').toHaveLength(0);
  });

  test('гостя со страницы создания переводит на страницу входа', async ({ page }) => {
    // Arrange
    const createAdPage = new CreateAdPage(page);
    const loginPage = new AuthLoginPage(page);

    // Act
    await createAdPage.open();

    // Assert
    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(loginPage.heading).toBeVisible();
  });
});
