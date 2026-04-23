<!-- src/views/LoginView.vue -->
<template>
  <main class="container auth-page">
    <div class="auth-container">
      <div class="auth-card">
        <h1>Войти в аккаунт</h1>
        <form @submit.prevent="handleLogin" class="auth-form">
          <div class="form-group">
            <label>Email</label>
            <input v-model="email" type="email" placeholder="example@mail.com" required />
          </div>
          <div class="form-group">
            <label>Пароль</label>
            <input v-model="password" type="password" placeholder="Введите пароль" required />
          </div>
          <button type="submit" class="auth-button">Войти</button>
          <div v-if="error" class="loginMessage">{{ error }}</div>
          <div class="auth-footer">
            Нет аккаунта? <router-link to="/reg">Зарегистрироваться</router-link>
          </div>
        </form>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '../composables/useAuth.js'
import useNotification from '../composables/useNotification.js'

const email = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()
const { success, error: showError } = useNotification()

async function handleLogin() {
  try {
    error.value = ''
    // Используем функцию login из composable
    await login(email.value, password.value)
    success('Вы успешно вошли в систему!', 5000)
    // Ждем 500ms перед переходом
    setTimeout(() => {
      router.push('/')
    }, 500)
  } catch (err) {
    error.value = err.message || 'Ошибка входа'
    showError(error.value)
  }
}
</script>