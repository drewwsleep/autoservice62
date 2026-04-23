<template>
  <div>
    <div 
      v-show="globalNotification.show" 
      :class="['notification', `notification-${globalNotification.type}`, { 'notification-visible': globalNotification.show }]"
    >
      ✓ {{ globalNotification.text }}
    </div>
  </div>
</template>

<script setup>
import { globalNotification } from '../composables/useNotification'
import { watchEffect } from 'vue'

// Убедимся что компонент реагирует на изменения ref
watchEffect(() => {
  if (globalNotification.value.show) {
    // Компонент реагирует на изменение show
  }
})
</script>