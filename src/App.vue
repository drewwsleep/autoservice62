<!-- src/App.vue -->
<template>
  <div id="app">
    <Header />
    <main class="container">
      <router-view />
    </main>
    <Footer />
    <Notification />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import Header from './components/header/Header.vue'
import Footer from './components/footer/Footer.vue'
import Notification from './components/Notification.vue'
import { currentUser } from './composables/useAuth.js'

onMounted(() => {
  console.log('App initialized, current user:', currentUser.value)
})
</script>

