<template>
  <aside id="admin">
    <h2>Администрирование</h2>
    <p class="section-desc">Управление записями клиентов и статистика</p>
    <div class="admin-container">
      <div class="admin-controls">
        <h3>Действия</h3>
        <button @click="showAddModal = true" class="btn-admin">Добавить товар</button>
        <button @click="loadRecords" class="btn-admin">Показать все записи</button>
        <button @click="clearAllRecords" class="btn-admin">Очистить данные</button>
      </div>

      <div class="admin-stats">
        <h3>Статистика</h3>
        <div class="stats-grid">
          <div class="stat-item"><p class="stat-label">Всего записей:</p><p class="stat-value">{{ records.length }}</p></div>
          <div class="stat-item"><p class="stat-label">Сегодня записей:</p><p class="stat-value">{{ todayCount }}</p></div>
          <div class="stat-item"><p class="stat-label">Общий доход:</p><p class="stat-value">{{ totalRevenue }} ₽</p></div>
        </div>
      </div>

      <div class="admin-records">
        <h3>Записи клиентов</h3>
        <div v-if="records.length === 0" class="empty-message">Записей нет</div>
        <div v-else>
          <div v-for="r in records" :key="r.id" class="admin-record-item">
            <div class="record-header">
              <span class="record-number">#{{ records.indexOf(r) + 1 }}</span>
              <button @click="deleteRecord(r.id)" class="btn-delete-record">Удалить</button>
            </div>
            <div class="record-details">
              <p><strong>Имя:</strong> {{ r.clientName }}</p>
              <p><strong>Телефон:</strong> {{ r.clientPhone }}</p>
              <p><strong>Email:</strong> {{ r.clientEmail }}</p>
              <p><strong>Авто:</strong> {{ r.carModel }}</p>
              <p><strong>Услуга:</strong> {{ r.service }}</p>
              <p><strong>Дата:</strong> {{ r.date }} {{ r.time }}</p>
              <p><strong>Стоимость:</strong> {{ r.total }} ₽</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AddItemModal v-model:visible="showAddModal" @item-added="onItemAdded" />
  </aside>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import useCatalog from '../composables/useCatalog'
import useNotification from '../composables/useNotification'
import AddItemModal from '../components/modal/AddItemModal.vue'

const records = ref([])
const { services, parts, loadCatalog } = useCatalog()
const { success, error: showError } = useNotification()
const showAddModal = ref(false)

const todayCount = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return records.value.filter(r => r.date === today).length
})

const totalRevenue = computed(() =>
  records.value.reduce((sum, r) => sum + (r.total || 0), 0)
)

async function loadRecords() {
  try {
    const res = await fetch('/api/records')
    if (!res.ok) throw new Error('Ошибка загрузки')
    records.value = await res.json()
    success(`Загружено записей: ${records.value.length}`)
  } catch (err) {
    showError('Ошибка загрузки записей')
  }
}

async function deleteRecord(id) {
  try {
    const res = await fetch(`/api/records/${id}`, { method: 'DELETE' })
    if (res.ok) {
      success('Запись удалена')
      await loadRecords()
    } else {
      showError('Ошибка удаления записи')
    }
  } catch (err) {
    showError('Ошибка удаления записи')
  }
}

async function clearAllRecords() {
  try {
    const res = await fetch('/api/records', { method: 'DELETE' })
    if (res.ok) {
      success('Все записи удалены')
      records.value = []
    } else {
      showError('Ошибка очистки записей')
    }
  } catch (err) {
    showError('Ошибка очистки записей')
  }
}

function onItemAdded(item) {
  if (item.id) {
    if (item.type === 'service') {
      services.value.push(item)
    } else {
      parts.value.push(item)
    }
  }
  loadCatalog()
}

onMounted(async () => {
  await Promise.all([
    loadRecords(),
    loadCatalog()
  ])
})
</script>