// src/composables/useCatalog.js
import { ref, computed } from 'vue';
import { currentUser } from './useAuth.js';

// ГЛОБАЛЬНОЕ СОСТОЯНИЕ (создаётся один раз)
let instance = null;

function createCatalog() {
  const services = ref([]);
  const parts = ref([]);

  // Расчёт цены на основе объёма двигателя
  const calculatePrice = (item) => {
    const engineVolume = currentUser.value?.car?.engineVolume;
    
    // Если нет правил ценообразования или данных об авто — возвращаем базовую цену
    if (!engineVolume || !item.pricingRules?.engineVolume) {
      return item.price || item.basePrice || 0;
    }

    // Находим подходящее правило
    const rule = item.pricingRules.engineVolume.find(r => engineVolume <= r.upTo);
    return rule ? rule.price : item.pricingRules.engineVolume.slice(-1)[0].price;
  };

  // Загрузка каталога
  const loadCatalog = async () => {
    try {
      const res = await fetch('/api/items');
      if (!res.ok) throw new Error('Ошибка загрузки каталога');
      const data = await res.json();
      services.value = data.services || [];
      parts.value = data.parts || [];
    } catch (err) {
      console.error('Ошибка загрузки каталога:', err);
      services.value = [];
      parts.value = [];
    }
  };

  return {
    services,
    parts,
    loadCatalog,
    calculatePrice
  };
}

export default function useCatalog() {
  // Возвращаем один и тот же экземпляр для всех компонентов
  if (!instance) {
    instance = createCatalog();
  }
  return instance;
}