// ВРЕМЕННЫЙ тест для отладки. После разбора удалите этот файл.
import { test } from '../../fixtures/ads.fixture.js';
import { BASE_URL } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { exactText } from '../../helpers/testData.js';

// Случайные русские буквы — уникальность без цифр
function randomLetters(length) {
  const letters = 'абвгдежзиклмнопрстуфхцчшэюя';
  return Array.from({ length }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
}

test('ВРЕМЕННЫЙ: название или возраст объявления', async ({ browser, createAd }) => {
  test.setTimeout(180_000);

  const plainAd = await createAd({ title: `Варежки ${randomLetters(8)}`, description: 'зима' });
  const defaultAd = await createAd();

  const checkAsGuest = async (label, searchText, title) => {
    const context = await browser.newContext({ baseURL: BASE_URL });
    const page = await context.newPage();
    const mainPage = new MainPage(page);
    const favoritesPage = new FavoritesPage(page);

    // Первая карточка с точным названием (одноимённых может быть несколько)
    const cardIn = (p) => p.locator('[data-marker="advertisement-card"]').filter({
      has: p.locator('[data-marker="ad-card-title"]', { hasText: exactText(title) }),
    }).first();

    await page.goto('/');
    await page.locator('[data-marker="search-input"]').fill(searchText);
    await page.locator('[data-marker="search-input"]').press('Enter');
    const catalogCard = cardIn(page);
    await catalogCard.locator('[data-marker="favorite-button"]').click();
    await catalogCard.locator('[data-marker="favorite-button"][data-favorited="true"]').waitFor();

    await mainPage.openFavorites();
    await cardIn(page).waitFor();
    await favoritesPage.reload();
    await cardIn(page).waitFor();
    await page.waitForTimeout(2000);

    const heart = await cardIn(page).locator('[data-marker="favorite-button"]').getAttribute('data-favorited');
    console.log(`${label}: сердечко после обновления = ${heart}`);
    await context.close();
  };

  console.log('');
  await checkAsGuest('А. Старое «снеговик»                 ', 'снеговик', 'снеговик');
  await checkAsGuest(`Б. Новое, обычное название «${plainAd.title}»`, plainAd.title, plainAd.title);
  await checkAsGuest(`В. Новое, «${defaultAd.title}»`, defaultAd.title, defaultAd.title);
});
