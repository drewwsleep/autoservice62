<template>
  <div class="container order-container">
    <section v-if="orderStatus === 'loading'" class="loading-section">
      <div class="loading-spinner">⏳</div>
      <h2>Обработка заказа...</h2>
    </section>

    <template v-else-if="orderStatus === 'success' && order">
      <section class="order-confirmation">
        <div class="confirmation-icon">✅</div>
        <h2>Заказ успешно создан!</h2>
        <p class="order-number">Номер заказа: <strong>#{{ order.id }}</strong></p>
        <p class="order-date">Дата: {{ formatDate(order.createdAt) }}</p>
      </section>

      <section class="order-items">
        <h3>Ваши товары и услуги</h3>
        <div v-for="(item, i) in order.items" :key="i" class="order-item">
          <img v-if="item.image" :src="item.image" class="order-item-image" />
          <div v-else-if="item.type === 'service'" class="order-item-icon">⚙️</div>
          <div class="item-info">
            <strong>{{ item.name }}</strong>
            <div class="item-meta">
              {{ item.type === 'service' ? 'Услуга' : 'Запчасть' }} — {{ formatPrice(item.price) }}
            </div>
          </div>
          <div class="item-qty">×{{ item.qty }}</div>
        </div>
      </section>

      <aside class="order-summary">
        <h2>Детали заказа</h2>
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

        <router-link to="/my-orders" class="btn-back">→ Мои заказы</router-link>
        <router-link to="/" class="btn-back secondary">← Вернуться на главную</router-link>
      </aside>
    </template>

    <template v-else-if="orderStatus === 'error'">
      <section class="error-section">
        <div class="error-icon">❌</div>
        <h2>Ошибка при создании заказа</h2>
        <p>{{ errorMessage }}</p>
        <router-link to="/cart" class="btn-back">← Вернуться в корзину</router-link>
      </section>
    </template>

    <template v-else>
      <section class="empty-section">
        <div class="empty-icon">📭</div>
        <h2>Корзина пуста</h2>
        <p>Добавьте товары перед оформлением заказа</p>
        <router-link to="/" class="btn-back">← Вернуться в каталог</router-link>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { currentUser } from '../composables/useAuth.js'
import useCart from '../composables/useCart.js'
import useNotification from '../composables/useNotification.js'

const router = useRouter()
const user = computed(() => currentUser.value)
const { cartItems, loadCart, saveCart } = useCart()
const { success, error: showError } = useNotification()

const orderStatus = ref('loading') // loading, success, error, empty
const order = ref(null)
const errorMessage = ref('')

// Защита от доступа неавторизованных пользователей
watch(() => user.value, (newUser) => {
  if (!newUser || newUser.role !== 'user') {
    router.push('/login')
  } else {
    loadCart()
  }
}, { immediate: true })

function formatPrice(num) {
  return (num || 0).toLocaleString('ru-RU') + ' ₽'
}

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

async function createOrder() {
  try {
    if (!cartItems.value || cartItems.value.length === 0) {
      orderStatus.value = 'empty'
      return
    }

    orderStatus.value = 'loading'

    // Подготавливаем данные заказа
    const servicesCost = cartItems.value
      .filter(i => i.type === 'service')
      .reduce((s, i) => s + i.price * i.qty, 0)
    
    const partsCost = cartItems.value
      .filter(i => i.type === 'part')
      .reduce((s, i) => s + i.price * i.qty, 0)

    const orderData = {
      items: cartItems.value,
      servicesCost,
      partsCost,
      total: servicesCost + partsCost,
      userName: user.value.name,
      userEmail: user.value.email,
      userPhone: user.value.phone || '',
      carModel: user.value.car?.model || '',
      userId: user.value.id
    }

    console.log('📤 Отправляю заказ:', orderData)

    // Отправляем заказ на сервер
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    })

    const data = await res.json()
    console.log('📥 Ответ от сервера:', data)

    if (!res.ok) {
      throw new Error(data.error || 'Ошибка при создании заказа')
    }

    const createdOrder = data.order
    order.value = createdOrder
    orderStatus.value = 'success'
    
    // Очищаем корзину
    await saveCart([])
    
    success('Заказ успешно создан!', 3000)
  } catch (err) {
    console.error('❌ Ошибка создания заказа:', err)
    errorMessage.value = err.message || 'Неизвестная ошибка'
    orderStatus.value = 'error'
    showError(errorMessage.value)
  }
}

onMounted(async () => {
  if (user.value?.role === 'user') {
    await loadCart()
    // Создаем заказ при загрузке страницы
    await createOrder()
  }
})
</script>