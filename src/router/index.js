// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

// Импортируем компоненты страниц
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import CartView from '../views/CartView.vue'
import OrderView from '../views/OrderView.vue'
import MyOrdersView from '../views/MyOrdersView.vue'
import OrderDetailsView from '../views/OrderDetailsView.vue'
import AdminView from '../views/AdminView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/login', component: LoginView },
  { path: '/reg', component: RegisterView },
  { path: '/cart', component: CartView, meta: { requiresAuth: true, userOnly: true } },
  { path: '/order', component: OrderView, meta: { requiresAuth: true, userOnly: true } },
  { path: '/my-orders', component: MyOrdersView, meta: { requiresAuth: true, userOnly: true } },
  { path: '/order-details/:id', component: OrderDetailsView, meta: { requiresAuth: true, userOnly: true } },
  { path: '/admin', component: AdminView, meta: { requiresAuth: true, adminOnly: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Глобальный guard для защиты маршрутов
router.beforeEach((to, from, next) => {
  const user = JSON.parse(localStorage.getItem('currentUser'))

  if (to.meta.requiresAuth && !user) {
    next('/login')
  } else if (to.meta.userOnly && user?.role !== 'user') {
    next('/')
  } else if (to.meta.adminOnly && user?.role !== 'admin') {
    next('/')
  } else {
    next()
  }
})

export default router