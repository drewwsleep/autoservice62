<template>
  <main class="container auth-page">
    <div class="auth-container">
      <div class="auth-card">
        <h1>Регистрация</h1>
        <form @submit.prevent="handleRegister" class="auth-form register-form">
          <div class="form-group"><label>Имя</label><input v-model="name" placeholder="Иван Иванов" required /></div>
          <div class="form-group"><label>Email</label><input v-model="email" type="email" placeholder="example@mail.com" required /></div>
          <div class="form-group"><label>Телефон</label><input v-model="phone" placeholder="+7 (999) 123-45-67" required /></div>
          <div class="form-group"><label>Пароль</label><input v-model="password" type="password" placeholder="Введите пароль" required /></div>
          <div class="form-group"><label>Подтверждение пароля</label><input v-model="confirmPassword" type="password" placeholder="Повторите пароль" required /></div>
          <div class="form-group"><label>Марка/модель</label><input v-model="carModel" placeholder="BMW X5" required /></div>
          <div class="form-group"><label>Объём двигателя (л)</label><input v-model.number="engineVolume" type="number" step="0.1" min="0.5" max="6.0" placeholder="2.0" required /></div>
          <div class="form-checkbox">
            <input id="terms" v-model="terms" type="checkbox" required />
            <label for="terms">Я соглашаюсь с условиями использования</label>
          </div>
          <button type="submit" class="auth-button">Зарегистрироваться</button>
          <div v-if="error" class="regMessage">{{ error }}</div>
          <div class="auth-footer">
            Уже есть аккаунт? <router-link to="/login">Войти</router-link>
          </div>
        </form>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { register } from '../composables/useAuth.js'
import useNotification from '../composables/useNotification.js'

const name = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const confirmPassword = ref('')
const carModel = ref('')
const engineVolume = ref(2.0)
const terms = ref(false)
const error = ref('')
const router = useRouter()
const { success, error: showError } = useNotification()

async function handleRegister() {
  if (password.value !== confirmPassword.value) {
    error.value = 'Пароли не совпадают'
    return
  }
  if (!terms.value) {
    error.value = 'Примите условия использования'
    return
  }

  try {
    error.value = ''
    // Используем функцию register из composable
    await register({
      name: name.value,
      email: email.value,
      password: password.value,
      carModel: carModel.value,
      engineVolume: engineVolume.value
    })
    success('Вы успешно зарегистрировались!', 5000)
    // Ждем 500ms перед переходом
    setTimeout(() => {
      router.push('/')
    }, 500)
  } catch (err) {
    error.value = err.message || 'Ошибка регистрации'
    showError(error.value)
  }
}
</script>