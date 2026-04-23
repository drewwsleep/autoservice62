<template>
  <div class="container orders-container">
    <section class="orders-header">
      <h2>Мои заказы</h2>
      <p class="section-desc">История всех ваших заказов и покупок</p>
    </section>

    <div class="orders-list">
      <div v-if="loading" class="loading-section">
        <div class="loading-spinner">⏳</div>
        <p>Загрузка заказов...</p>
      </div>

      <div v-else-if="orders.length === 0" class="empty-orders">
        <div class="empty-icon">📦</div>
        <h3>У вас еще нет заказов</h3>
        <p>Начните покупать со своего каталога товаров и услуг</p>
        <router-link to="/" class="btn-catalog">← Перейти в каталог</router-link>
      </div>

      <div v-else class="orders-grid">
        <article v-for="order in orders" :key="order.id" class="order-card">
          <div class="order-header-card">
            <div class="order-id">
              <span class="label">Заказ №</span>
              <span class="value">#{{ order.id }}</span>
            </div>
            <div class="order-status" :class="`status-${order.status}`">
              {{ getStatusLabel(order.status) }}
            </div>
          </div>

          <div class="order-date">
            {{ formatDate(order.createdAt) }}
          </div>

          <div class="order-items-preview">
            <p class="preview-label">Товары:</p>
            <ul>
              <li v-for="item in order.items.slice(0, 2)" :key="`${item.name}-${item.id}`">
                {{ item.name }} <span class="qty">×{{ item.qty }}</span>
              </li>
            </ul>
            <li v-if="order.items.length > 2" class="more-items">
              +{{ order.items.length - 2 }} ещё товаров
            </li>
          </div>

          <div class="order-details">
            <div class="detail-row">
              <span class="label">Стоимость:</span>
              <span class="value">{{ formatPrice(order.total) }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Заказчик:</span>
              <span class="value">{{ order.userName }}</span>
            </div>
          </div>

          <router-link
            :to="`/order-details/${order.id}`"
            class="btn-view-order"
          >
            Посмотреть детали →
          </router-link>
          <button
            class="btn-cancel-order"
            @click="cancelOrder(order.id)"
          >
            Отменить заказ
          </button>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { currentUser } from '../composables/useAuth.js'
import useNotification from '../composables/useNotification.js'

const router = useRouter()
const user = computed(() => currentUser.value)
const { success, error: showError } = useNotification()

const orders = ref([])
const loading = ref(true)

// Защита от доступа неавторизованных пользователей
watch(() => user.value, (newUser) => {
  if (!newUser || newUser.role !== 'user') {
    router.push('/login')
  } else {
    loadOrders()
  }
}, { immediate: true })

function formatDate(dateStr) {
  const date = new Date(dateStr)
  return date.toLocaleString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatPrice(num) {
  return (num || 0).toLocaleString('ru-RU') + ' ₽'
}

function getStatusLabel(status) {
  const statusMap = {
    pending: 'В обработке',
    processing: 'Обрабатывается',
    completed: 'Завершен',
    cancelled: 'Отменен'
  }
  return statusMap[status] || status
}

async function cancelOrder(orderId) {
  try {
    const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.error || 'Не удалось отменить заказ')
    }
    orders.value = orders.value.filter(o => o.id !== orderId)
    success('Заказ успешно отменен')
  } catch (err) {
    console.error('Ошибка отмены заказа:', err)
    showError(err.message || 'Не удалось отменить заказ')
  }
}

async function loadOrders() {
  try {
    loading.value = true
    const res = await fetch(`/api/orders/${user.value.id}`)

    if (!res.ok) {
      throw new Error('Ошибка загрузки заказов')
    }

    orders.value = await res.json()
    // Сортируем по дате (новые первыми)
    orders.value.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } catch (err) {
    console.error('Ошибка загрузки заказов:', err)
    showError('Не удалось загрузить заказы')
    orders.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (user.value?.role === 'user') {
    loadOrders()
  }
})
</script>

