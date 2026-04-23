<template>
  <header>
    <div class="header-top" :class="{ 'is-user': user?.role === 'user' }">
      <a @click="goHome" class="logo" style="cursor: pointer;">
        <img src="/assets/images/icon.png" alt="Garage 62" /> |Garage62
      </a>
      <div class="header-actions" v-if="user && user.role === 'user'">
        <router-link to="/cart" class="btn-cart" title="Корзина">
          🛒<span id="cartCount">{{ cartCount }}</span>
        </router-link>
      </div>
      <div class="auth-buttons" v-if="!user">
        <router-link to="/login" class="btn-login">Войти</router-link>
        <router-link to="/reg" class="btn-register">Зарегистрироваться</router-link>
      </div>
      <div v-else class="user-info">
        <div class="user-top">
          <span id="userName">{{ user.name }}</span>
          <span id="userRole">{{ user.role === 'admin' ? '(Администратор)' : '(Пользователь)' }}</span>
          <button @click="handleLogout" class="btn-logout">Выйти</button>
        </div>
        <div v-if="user.car" class="user-car" id="userCarInfo">
          {{ user.car.model }} • {{ user.car.engineVolume }} л
        </div>
      </div>
      <button
        class="mobile-menu-toggle"
        :class="{ open: isMobileMenuOpen }"
        type="button"
        aria-label="Открыть меню"
        aria-controls="mobile-main-nav"
        :aria-expanded="isMobileMenuOpen ? 'true' : 'false'"
        @click="toggleMobileMenu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>

    <div
      class="mobile-nav-backdrop"
      :class="{ open: isMobileMenuOpen }"
      @click="closeMobileMenu"
    ></div>

    <nav id="mobile-main-nav" :class="{ 'mobile-nav-open': isMobileMenuOpen }">
      <ul>
        <li><a @click="navigateTo('#services')">Услуги</a></li>
        <li><a @click="navigateTo('#parts')">Запчасти</a></li>
        <li v-if="user?.role === 'user'"><a @click="navigateTo('#booking')">Запись</a></li>
        <li v-if="user?.role === 'user'">
          <router-link to="/my-orders" @click="closeMobileMenu">Мои заказы</router-link>
        </li>
        <li v-if="user?.role === 'admin'"><a @click="navigateTo('#admin')">Администрирование</a></li>
      </ul>
    </nav>
  </header>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useCart from '../../composables/useCart.js'
import { currentUser, logout } from '../../composables/useAuth.js'

const { totalCount, loadCart } = useCart()
const router = useRouter()
const route = useRoute()

const user = computed(() => currentUser.value)
const cartCount = computed(() => totalCount.value)
const isMobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

const handleResize = () => {
  if (window.innerWidth > 768) {
    closeMobileMenu()
  }
}

const handleLogout = () => {
  closeMobileMenu()
  logout()
  router.push('/')
}

const goHome = () => {
  closeMobileMenu()
  window.location.href = '/'
}

const navigateTo = (anchor) => {
  closeMobileMenu()

  if (router.currentRoute.value.name !== 'home') {
    router.push('/').then(() => {
      setTimeout(() => {
        document.querySelector(anchor)?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    })
  } else {
    document.querySelector(anchor)?.scrollIntoView({ behavior: 'smooth' })
  }
}

const loadUserCart = async () => {
  if (user.value?.role === 'user') {
    await loadCart()
  }
}

onMounted(() => {
  loadUserCart()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})

watch(() => user.value?.id, () => {
  loadUserCart()
})

watch(() => route.fullPath, () => {
  closeMobileMenu()
})
</script>
