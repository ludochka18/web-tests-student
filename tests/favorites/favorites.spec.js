import { test, expect } from '../../fixtures/ads.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

// Браузер — гость (фикстура page). Объявления создаются через API
// от имени учебного аккаунта (фикстура createAd) и удаляются после теста.

test.describe('Избранное гостя', () => {
  test('пустое избранное: заголовок, сообщение и нет карточек', async ({ page }) => {
    // Arrange
    const mainPage = new MainPage(page);
    const favoritesPage = new FavoritesPage(page);
    await mainPage.open();

    // Act
    await mainPage.openFavorites();

    // Assert
    await expect(favoritesPage.heading).toHaveText('Избранное');
    await expect(favoritesPage.emptyMessage).toBeVisible();
    await expect(favoritesPage.cards, 'В пустом избранном не должно быть карточек').toHaveCount(0);
  });

  test('сердечко в каталоге добавляет объявление в избранное', async ({ page, createAd }) => {
    // Arrange
    const ad = await createAd();
    const mainPage = new MainPage(page);
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);
    await catalogPage.open();
    await catalogPage.search(ad.title);
    const catalogCard = catalogPage.card(ad.title);

    // Act
    await catalogCard.toggleFavorite();

    // Assert: сердечко в каталоге выбрано
    await expect(catalogCard.favoriteButton, 'Сердечко в каталоге должно стать выбранным')
      .toHaveAttribute('data-favorited', 'true');

    // Assert: в избранном та же карточка — то же название и тот же ID
    await mainPage.openFavorites();
    const favoriteCard = favoritesPage.card(ad.title);
    await expect(favoriteCard.title, 'Название карточки в избранном').toHaveText(ad.title);
    await expect(favoriteCard.link, 'ID объявления в ссылке карточки')
      .toHaveAttribute('href', `/advertisements/${ad.id}`);
  });

  test('после обновления страницы карточка остаётся в избранном', async ({ page, createAd }) => {
    // Arrange
    const ad = await createAd();
    const mainPage = new MainPage(page);
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);
    await catalogPage.open();
    await catalogPage.addToFavorites(ad.title);
    await mainPage.openFavorites();
    const favoriteCard = favoritesPage.card(ad.title);
    await expect(favoritesPage.heading).toBeVisible();
    await expect(favoriteCard.favoriteButton, 'Сердечко в избранном до обновления')
      .toHaveAttribute('data-favorited', 'true');

    // Act
    await favoritesPage.reload();

    // Assert
    await expect(page, 'После обновления должна остаться страница избранного').toHaveURL(/\/favorites/);
    await expect(favoriteCard.title, 'Карточка должна остаться после обновления').toHaveText(ad.title);
    await expect(favoriteCard.favoriteButton, 'Сердечко должно остаться выбранным')
      .toHaveAttribute('data-favorited', 'true');
  });

  test('сердечко в избранном убирает объявление', async ({ page, createAd }) => {
    // Arrange
    const ad = await createAd();
    const mainPage = new MainPage(page);
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);
    await catalogPage.open();
    await catalogPage.addToFavorites(ad.title);
    await mainPage.openFavorites();
    const favoriteCard = favoritesPage.card(ad.title);
    await expect(favoriteCard.title).toBeVisible();

    // Act
    await favoriteCard.toggleFavorite();

    // Assert: в избранном пусто
    await expect(favoriteCard.root, 'Карточка должна исчезнуть из избранного').toHaveCount(0);
    await expect(favoritesPage.cards, 'Избранное должно быть пустым').toHaveCount(0);
    await expect(favoritesPage.emptyMessage).toBeVisible();

    // Assert: в каталоге сердечко больше не выбрано
    await catalogPage.open();
    await catalogPage.search(ad.title);
    await expect(catalogPage.card(ad.title).favoriteButton, 'Сердечко в каталоге должно быть не выбрано')
      .toHaveAttribute('data-favorited', 'false');
  });

  test('поиск по избранному без совпадений и очистка поиска', async ({ page, createAd }) => {
    // Arrange
    const firstAd = await createAd();
    const secondAd = await createAd();
    const missingWord = 'абракадабра'; // в названиях «Автотест …» такого слова нет
    const mainPage = new MainPage(page);
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);
    await catalogPage.open();
    await catalogPage.addToFavorites(firstAd.title);
    await catalogPage.addToFavorites(secondAd.title);
    await mainPage.openFavorites();
    await expect(favoritesPage.cards).toHaveCount(2);

    // Act: ищем слово, которого нет
    await favoritesPage.search(missingWord);

    // Assert
    await expect(favoritesPage.cards, `По запросу «${missingWord}» карточек быть не должно`).toHaveCount(0);
    await expect(favoritesPage.emptyMessage).toBeVisible();

    // Act: очищаем поиск
    await favoritesPage.clearSearch();

    // Assert: обе карточки вернулись, у каждой выбрано сердечко
    for (const ad of [firstAd, secondAd]) {
      const card = favoritesPage.card(ad.title);
      await expect(card.title, `Карточка «${ad.title}» должна вернуться`).toBeVisible();
      await expect(card.favoriteButton, `Сердечко у «${ad.title}» должно быть выбрано`)
        .toHaveAttribute('data-favorited', 'true');
    }
    await expect(favoritesPage.cards).toHaveCount(2);
  });
});
