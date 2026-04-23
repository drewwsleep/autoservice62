// src/composables/useRecords.js
import { ref } from 'vue';

export default function useRecords() {
  const records = ref([]);

  // Загрузка всех записей
  const loadRecords = async () => {
    try {
      const res = await fetch('/api/records');
      if (!res.ok) throw new Error('Ошибка загрузки записей');
      records.value = await res.json();
    } catch (err) {
      console.error('Ошибка загрузки записей:', err);
      records.value = [];
    }
  };

  // Удаление записи по ID
  const deleteRecord = async (id) => {
    try {
      const res = await fetch(`/api/records/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Ошибка удаления записи');
      records.value = records.value.filter(r => r.id != id);
    } catch (err) {
      console.error('Ошибка удаления записи:', err);
      throw err;
    }
  };

  // Очистка всех записей
  const clearAllRecords = async () => {
    try {
      const res = await fetch('/api/records', { method: 'DELETE' });
      if (!res.ok) throw new Error('Ошибка очистки записей');
      records.value = [];
    } catch (err) {
      console.error('Ошибка очистки записей:', err);
      throw err;
    }
  };

  // Отправка новой записи
  const submitBooking = async (record) => {
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      if (!res.ok) throw new Error('Ошибка отправки записи');
      const data = await res.json();
      
      // Добавляем новую запись в локальный массив
      records.value.push({
        ...record,
        id: data.id,
        createdAt: new Date().toISOString()
      });
    } catch (err) {
      console.error('Ошибка отправки записи:', err);
      throw err;
    }
  };

  return {
    records,
    loadRecords,
    deleteRecord,
    clearAllRecords,
    submitBooking
  };
}