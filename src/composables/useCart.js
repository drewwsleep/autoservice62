// src/composables/useCart.js
import { ref, computed, watch } from 'vue';
import { currentUser } from './useAuth.js';

export default function useCart() {
  const cartItems = ref([]);

  // Обновление счётчика в хедере (если функция доступна)
  const updateCartCountHeader = (count) => {
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
      cartCountEl.textContent = count;
    }
  };

  // Загрузка корзины
  const loadCart = async () => {
    if (!currentUser.value?.id) {
      cartItems.value = [];
      updateCartCountHeader(0);
      return;
    }

    try {
      const res = await fetch(`/api/cart/${currentUser.value.id}`);
      if (!res.ok) throw new Error('Не удалось загрузить корзину');
      cartItems.value = await res.json();
      // Обновляем счётчик сразу после загрузки
      const count = cartItems.value.reduce((s, i) => s + i.qty, 0);
      updateCartCountHeader(count);
    } catch (err) {
      console.warn('Ошибка загрузки корзины:', err);
      cartItems.value = [];
      updateCartCountHeader(0);
    }
  };

  // Сохранение корзины
  const saveCart = async (newCart = null) => {
    if (!currentUser.value?.id) return;

    const dataToSave = newCart || cartItems.value;

    try {
      await fetch(`/api/cart/${currentUser.value.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave)
      });
      // Правильно обновляем cartItems, сохраняя реактивность
      if (newCart) {
        cartItems.value = newCart;
      }
      // Обновляем счётчик сразу после сохранения
      const count = cartItems.value.reduce((s, i) => s + i.qty, 0);
      updateCartCountHeader(count);
    } catch (err) {
      console.error('Ошибка сохранения корзины:', err);
      alert('Не удалось сохранить корзину');
    }
  };

  // Добавление товара
  const addToCart = async (item) => {
    await loadCart(); // Сначала загружаем актуальную корзину
    const found = cartItems.value.find(i => i.type === item.type && i.name === item.name);

    if (found) {
      found.qty++;
    } else {
      cartItems.value.push({ ...item, qty: 1 });
    }

    await saveCart(cartItems.value);
    const totalCount = cartItems.value.reduce((s, i) => s + i.qty, 0);
    updateCartCountHeader(totalCount);
  };

  // Вычисляемые свойства
  const totalPrice = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.price * item.qty, 0)
  );

  const totalCount = computed(() =>
    cartItems.value.reduce((s, i) => s + i.qty, 0)
  );

  // Наблюдатель за изменениями (для автоматического обновления счётчика)
  watch(cartItems, (newCart) => {
    const count = newCart.reduce((s, i) => s + i.qty, 0);
    updateCartCountHeader(count);
  }, { deep: true });

  return {
    cartItems,
    totalPrice,
    totalCount,
    loadCart,
    saveCart,
    addToCart
  };
}