<template>
  <section id="cart">
    <h2>Ваша корзина</h2>
    <p class="section-desc">Проверяйте товары и услуги перед оформлением</p>
    <div class="cart-container">
      <div class="cart-list">
        <div v-if="cartItems.length === 0" class="empty-message">
          <p>В корзине пока ничего нет</p>
        </div>
        <div v-else v-for="(item, index) in cartItems" :key="`${item.type}-${item.name}`" class="cart-item">
          <img v-if="item.image" :src="item.image" :alt="item.name" class="cart-item-image" />
          <div v-else-if="item.type === 'service'" class="cart-item-icon">⚙️</div>
          <div class="item-info">
            <strong>{{ item.name }}</strong>
            <div class="item-meta">
              <span>{{ item.type === 'service' ? 'Услуга' : 'Запчасть' }}</span>
              <span>{{ formatPrice(item.price) }}</span>
            </div>
          </div>
          <div class="item-controls">
            <template v-if="item.type === 'part'">
              <button @click="decreaseItem(index)" class="btn-admin btn-decrease" title="Уменьшить количество">−</button>
              <span class="item-qty">{{ item.qty }}</span>
              <button @click="increaseItem(index)" class="btn-admin btn-increase" title="Увеличить количество">+</button>
            </template>
            <button @click="removeItem(index)" class="btn-remove btn-delete-record">Удалить</button>
          </div>
        </div>
      </div>
      <aside class="cart-summary">
        <h3>Итого</h3>
        <p class="cart-total">{{ formatPrice(totalPrice) }}</p>
        <template v-if="cartItems.length > 0">
          <button id="btnClearCart" @click="clearCart">Очистить корзину</button>
          <router-link id="btnCheckout" to="/order">Оформить заказ</router-link>
        </template>
        <template v-else>
          <router-link id="btnCatalog" to="/">← Вернуться в каталог</router-link>
        </template>
      </aside>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { currentUser } from '../composables/useAuth.js'
import useCart from '../composables/useCart.js'

const router = useRouter()
const user = computed(() => currentUser.value)
const { cartItems, totalPrice, loadCart, saveCart } = useCart()

// Защита от доступа неавторизованных пользователей и переключение при logout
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

function increaseItem(index) {
  cartItems.value[index].qty++
  saveCart()
}

function decreaseItem(index) {
  if (cartItems.value[index].qty > 1) cartItems.value[index].qty--
  else cartItems.value.splice(index, 1)
  saveCart()
}

function removeItem(index) {
  cartItems.value.splice(index, 1)
  saveCart()
}

async function clearCart() {
  cartItems.value = []
  await saveCart()
}

// Загрузить корзину при монтировании, если пользователь авторизован
onMounted(() => {
  if (user.value?.role === 'user') {
    loadCart()
  }
})
</script>