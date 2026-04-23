import { ref } from 'vue'

// Глобальное уведомление, доступное из всех компонентов
export const globalNotification = ref({
  show: false,
  text: '',
  type: 'success' // success, error, info
})

let notificationTimeout = null

const showNotification = (text, type = 'success', duration = 3000) => {
  // Очищаем предыдущий timeout если есть
  if (notificationTimeout) {
    clearTimeout(notificationTimeout)
  }
  
  // Обновляем каждое поле отдельно для гарантии реактивности
  globalNotification.value.show = true
  globalNotification.value.text = text
  globalNotification.value.type = type
  
  notificationTimeout = setTimeout(() => {
    globalNotification.value.show = false
    globalNotification.value.text = ''
    globalNotification.value.type = 'success'
  }, duration)
}

const success = (text, duration = 3000) => {
  showNotification(text, 'success', duration)
}

const error = (text, duration = 3000) => {
  showNotification(text, 'error', duration)
}

const info = (text, duration = 3000) => {
  showNotification(text, 'info', duration)
}

export default function useNotification() {
  return {
    globalNotification,
    success,
    error,
    info
  }
}
