// Уникальная часть названия: время + случайные символы.
// Так объявления разных тестов и разных прогонов не путаются между собой.
export function uniqueSuffix() {
  return `${Date.now()}${Math.random().toString(36).slice(2, 7)}`;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Шаблон «текст целиком, без лишнего»: для поиска элемента с точным названием
export function exactText(text) {
  return new RegExp(`^\\s*${escapeRegExp(text)}\\s*$`);
}

// Шаблон цены так, как её показывает сайт: 1500 -> «1 500 ₽» (пробелы любые)
export function pricePattern(price) {
  const withSpaces = String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return new RegExp(`^\\s*${withSpaces.replace(/ /g, '\\s?')}\\s?₽\\s*$`);
}

// Данные объявления по умолчанию. Любое поле можно переопределить:
// buildAdData({ price: 1000001 })
export function buildAdData(overrides = {}) {
  const suffix = uniqueSuffix();

  return {
    title: `Автотест ${suffix}`,
    description: `Описание объявления для автотеста ${suffix}`,
    price: 1500,
    quantity: 5,
    ...overrides,
  };
}
