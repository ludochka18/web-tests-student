// ПОДГОТОВКА И ОЧИСТКА
import { test as base, expect } from './auth.fixture.js';
import { login } from '../helpers/auth.js';
import { loadCredentials } from '../configs/environment.js';
import {
  createAdvertisement,
  deleteOwnAdvertisement,
  findMyAdvertisementsByTitle,
} from '../helpers/advertisements.js';
import { buildAdData } from '../helpers/testData.js';

export const test = base.extend({
  // Сессия учебного аккаунта для запросов к API (в браузер не попадает)
  apiAuth: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },

  // Запоминает объявления теста и удаляет их после теста, даже если тест упал
  adCleanup: async ({ request, apiAuth }, use) => {
    const ids = new Set();
    const titles = new Set();

    await use({
      trackId: (id) => ids.add(id),
      trackTitle: (title) => titles.add(title),
    });

    // Подстраховка для UI-тестов: если ID не успели сохранить,
    // находим объявление по уникальному названию
    for (const title of titles) {
      const found = await findMyAdvertisementsByTitle(request, apiAuth.token, title);
      found.forEach((ad) => ids.add(ad.id));
    }

    const errors = [];
    for (const id of ids) {
      try {
        await deleteOwnAdvertisement(request, apiAuth, id);
      } catch (error) {
        errors.push(`${id}: ${error.message}`);
      }
    }

    if (errors.length) {
      throw new Error(`Не удалось удалить тестовые объявления:\n${errors.join('\n')}`);
    }
  },

  // Готовит данные для объявления, которое тест будет публиковать через форму.
  // Название запоминается: если объявление всё-таки создастся, после теста его удалят.
  adData: async ({ adCleanup }, use) => {
    await use((overrides = {}) => {
      const data = buildAdData(overrides);
      adCleanup.trackTitle(data.title);
      return data;
    });
  },

  
  // Создаёт объявление через API и сразу ставит его на удаление
  createAd: async ({ request, apiAuth, adCleanup }, use) => {
    await use(async (overrides = {}) => {
      const data = buildAdData(overrides);
      const ad = await createAdvertisement(request, apiAuth.token, data);
      adCleanup.trackId(ad.id);
      return ad;
    });
  },
});

export { expect };
