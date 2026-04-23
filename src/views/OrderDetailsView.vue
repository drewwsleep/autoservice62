<template>
  <div class="container order-details-container">
    <div v-if="loading" class="loading-section">
      <div class="loading-spinner">⏳</div>
      <p>Загрузка заказа...</p>
    </div>

    <template v-else-if="order">
      <section class="order-confirmation">
        <div class="confirmation-icon">✅</div>
        <h2>Детали заказа</h2>
        <p class="order-number">Номер: <strong>#{{ order.id }}</strong></p>
        <p class="order-date">{{ formatDate(order.createdAt) }}</p>
      </section>

      <section class="order-items">
        <h3>Товары и услуги</h3>
        <div v-for="(item, i) in order.items" :key="i" class="order-item">
          <img v-if="item.image" :src="resolveImageUrl(item.image)" class="order-item-image" />
          <div v-else-if="item.type === 'service'" class="order-item-icon">⚙️</div>
          <div class="item-info">
            <strong>{{ item.name }}</strong>
            <div class="item-meta">
              {{ item.type === 'service' ? 'Услуга' : 'Запчасть' }} — {{ formatPrice(item.price) }}
            </div>
          </div>
          <div class="item-qty">×{{ item.qty }}</div>
          <div class="item-total">{{ formatPrice(item.price * item.qty) }}</div>
        </div>
      </section>

      <aside class="order-summary">
        <h2>Итого</h2>
        <div class="summary-row">
          <span>Стоимость работ:</span>
          <span>{{ formatPrice(order.servicesCost) }}</span>
        </div>
        <div class="summary-row">
          <span>Запчасти:</span>
          <span>{{ formatPrice(order.partsCost) }}</span>
        </div>
        <div class="summary-row summary-total">
          <span>Общая сумма:</span>
          <span>{{ formatPrice(order.total) }}</span>
        </div>

        <div class="order-info-box">
          <h4>Данные заказчика</h4>
          <p><strong>Имя:</strong> {{ order.userName }}</p>
          <p><strong>Email:</strong> {{ order.userEmail }}</p>
          <p v-if="order.userPhone"><strong>Телефон:</strong> {{ order.userPhone }}</p>
          <p v-if="order.carModel"><strong>Автомобиль:</strong> {{ order.carModel }}</p>
        </div>

        <div class="order-status">
          <strong>Статус:</strong>
          <span :class="`status-${order.status}`">{{ getStatusLabel(order.status) }}</span>
        </div>

        <router-link to="/my-orders" class="btn-back">← Вернуться к заказам</router-link>
      </aside>
    </template>

    <template v-else>
      <section class="error-section">
        <div class="error-icon">❌</div>
        <h2>Заказ не найден</h2>
        <p>К сожалению, заказ с таким номером не существует</p>
        <router-link to="/my-orders" class="btn-back">← Вернуться к заказам</router-link>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { currentUser } from '../composables/useAuth.js'
import useNotification from '../composables/useNotification.js'

const router = useRouter()
const route = useRoute()
const user = computed(() => currentUser.value)
const { error: showError } = useNotification()

const order = ref(null)
const loading = ref(true)
const orderId = route.params.id

// Защита от доступа неавторизованных пользователей
watch(() => user.value, (newUser) => {
  if (!newUser || newUser.role !== 'user') {
    router.push('/login')
  } else {
    loadOrder()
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

function resolveImageUrl(image) {
  if (!image) return ''
  if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/')) {
    return image
  }
  return `/${image}`
}

async function loadOrder() {
  try {
    loading.value = true
    // Получаем все заказы пользователя и находим нужный
    const res = await fetch(`/api/orders/${user.value.id}`)

    if (!res.ok) {
      throw new Error('Ошибка загрузки заказа')
    }

    const orders = await res.json()
    const foundOrder = orders.find(o => o.id.toString() === orderId.toString())

    if (foundOrder) {
      order.value = foundOrder
    }
  } catch (err) {
    console.error('Ошибка загрузки заказа:', err)
    showError('Не удалось загрузить заказ')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (user.value?.role === 'user') {
    loadOrder()
  }
})
</script>

