// ЗАПРОСЫ К API ДЛЯ ОБЪЯВЛЕНИЙ
import fs from 'node:fs';
import path from 'node:path';
import { expect } from '@playwright/test';

// Фотография для объявлений лежит в репозитории
export const PHOTO_PATH = path.resolve('assets/test-photo.png');

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

// Создаёт объявление через API и возвращает ответ сервера (в нём id и user_id)
export async function createAdvertisement(request, token, ad) {
  const response = await request.post('/api/v1/advertisement', {
    headers: authHeaders(token),
    multipart: {
      title: ad.title,
      description: ad.description,
      price: String(ad.price),
      quantity: String(ad.quantity),
      photos: {
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: fs.readFileSync(PHOTO_PATH),
      },
    },
  });

  expect(
    response.status(),
    `Создание объявления через API не удалось. Ответ сервера: ${await response.text()}`,
  ).toBe(201);

  return response.json();
}

// Возвращает объявление по ID или null, если его уже нет
export async function getAdvertisement(request, id) {
  const response = await request.get('/api/v1/advertisement', { params: { id } });

  if (response.status() === 404) return null;

  expect(response.status(), `Не удалось получить объявление ${id}`).toBe(200);
  return response.json();
}

// Ищет объявления текущего пользователя по названию
export async function findMyAdvertisementsByTitle(request, token, title) {
  const response = await request.get('/api/v1/my/advertisements', {
    headers: authHeaders(token),
    params: { search: title, limit: 50 },
  });

  expect(response.status(), `Не удалось получить список «Мои объявления»`).toBe(200);

  const { items = [] } = await response.json();
  return items.filter((ad) => ad.title === title);
}

// Удаляет объявление, только если оно принадлежит пользователю из auth.
// Возвращает true, если удалило.
export async function deleteOwnAdvertisement(request, auth, id) {
  const ad = await getAdvertisement(request, id);
  if (!ad) return false;

  if (ad.user_id !== auth.user.id) {
    console.warn(`Объявление ${id} принадлежит другому пользователю (${ad.user_id}), не удаляем`);
    return false;
  }

  const response = await request.delete('/api/v1/advertisement', {
    headers: authHeaders(auth.token),
    params: { id },
  });

  expect(response.status(), `Не удалось удалить объявление ${id}`).toBe(204);
  return true;
}
