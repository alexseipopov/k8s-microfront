// @ts-ignore
const initSharing = __webpack_init_sharing__ as (scope: string) => Promise<void>;

// Инициализация Module Federation
export async function initFederation() {
  try {
    // Инициализация shared scope
    await initSharing('default');
    console.log('Module Federation инициализирован успешно');
  } catch (err) {
    console.error('Ошибка инициализации Module Federation:', err);
    throw err;
  }
}