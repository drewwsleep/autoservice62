<template>
  <div class="home">
    <!-- HERO SECTION -->
    <section class="hero-section">
      <div class="hero-slider">
        <div v-for="(slide, i) in slides" :key="i" class="hero-slide" :class="{ active: i === 0 }">
          <img :src="slide" :alt="'Слайд ' + (i + 1)" />
        </div>
        <div class="hero-overlay"></div>
      </div>
      <div class="hero-content">
        <h1>Премиальные услуги для истинных ценителей</h1>
        <p>Крупнейший автосервис в регионе. Более 15 лет на рынке, 5000+ довольных клиентов...</p>
        <div class="cta-buttons">
          <button class="btn-primary" @click="scrollTo('#services')">Наши услуги</button>
          <button class="btn-secondary" @click="scrollTo('#booking')">Записаться</button>
        </div>
      </div>
    </section>

    <!-- ПОИСК И ФИЛЬТРЫ -->
    <section id="filters" class="filters-section">
      <div class="filter-container">
        <div class="filter-column">
          <input type="text" id="searchInput" v-model="searchTerm" placeholder="Поиск по названию или описанию..." />
          <select id="typeFilter" v-model="typeFilter">
            <option value="all">Все</option>
            <option value="service">Только услуги</option>
            <option value="part">Только запчасти</option>
          </select>
        </div>
        <div class="price-and-reset">
          <div class="price-column">
            <input type="number" id="priceFrom" v-model.number="priceFrom" placeholder="Цена от" min="0" />
            <input type="number" id="priceTo" v-model.number="priceTo" placeholder="Цена до" min="0" />
          </div>
          <button class="btn-reset-filters" @click="resetFilters">Сбросить</button>
        </div>
      </div>
    </section>

    <!-- УСЛУГИ -->
    <section id="services">
      <h2>Наши услуги</h2>
      <p class="section-desc">Полный спектр услуг по обслуживанию и ремонту автомобилей</p>
      <div class="services-grid">
        <article
          v-for="service in filteredServices"
          :key="service.id"
          class="service-card"
        >
          <h3>{{ service.name }}</h3>
          <p class="price">{{ formatPrice(getPrice(service, user?.car?.engineVolume || null)) }}</p>
          <p class="desc">{{ service.description }}</p>
          <div v-if="service.parts && service.parts.length" class="service-parts">
            <p><strong>Включает:</strong></p>
            <ul>
              <li v-for="part in service.parts" :key="part">{{ part }}</li>
            </ul>
          </div>
          <button
            v-if="user?.role === 'admin'"
            class="btn-delete-item"
            @click="deleteItem(service.id, 'service')"
          >🗑️ Удалить</button>
          <button
            v-else-if="user"
            class="btn-select-service"
            :class="{ added: isRecentlyAdded({ type: 'service', ...service }) }"
            @click="addToCart({ type: 'service', ...service })"
            :disabled="isRecentlyAdded({ type: 'service', ...service })"
          >{{ isRecentlyAdded({ type: 'service', ...service }) ? '✓ Добавлено' : 'Выбрать' }}</button>
        </article>
      </div>
    </section>

    <!-- ЗАПЧАСТИ -->
    <section id="parts">
      <h2>Запчасти в наличии</h2>
      <p class="section-desc">Высококачественные запчасти от проверенных производителей</p>
      <div class="parts-grid">
        <article
          v-for="part in filteredParts"
          :key="part.id"
          class="part-card"
        >
          <div v-if="part.image" class="part-image">
            <img :src="part.image" :alt="part.name" />
          </div>
          <h3>{{ part.name }}</h3>
          <p class="price">{{ formatPrice(getPrice(part, user?.car?.engineVolume || null)) }}</p>
          <p class="desc">{{ part.description }}</p>
          <button
            v-if="user?.role === 'admin'"
            class="btn-delete-item"
            @click="deleteItem(part.id, 'part')"
          >🗑️ Удалить</button>
          <button
            v-else-if="user"
            class="btn-to-cart"
            :class="{ added: isRecentlyAdded({ type: 'part', ...part }) }"
            @click="addToCart({ type: 'part', ...part })"
          >{{ isRecentlyAdded({ type: 'part', ...part }) ? '✓ Добавлено' : 'В корзину' }}</button>
        </article>
      </div>
    </section>

    <!-- БРОНИРОВАНИЕ -->
    <section id="booking" v-if="user && user.role !== 'admin'">
      <h2>Запись на прием</h2>
      <p class="section-desc">Выберите удобное время для посещения</p>
      <div class="booking-container">
        <div class="booking-form-wrapper">
          <h3>Форма записи</h3>
          <form @submit.prevent="submitBooking">
            <div class="form-group">
              <label>Ваше имя:</label>
              <input v-model="booking.clientName" placeholder="Иван Иванов" required />
            </div>
            <div class="form-group">
              <label>Телефон:</label>
              <input v-model="booking.clientPhone" placeholder="+7 (999) 123-45-67" required />
            </div>
            <div class="form-group">
              <label>Email:</label>
              <input v-model="booking.clientEmail" placeholder="example@mail.com" />
            </div>
            <div class="form-group">
              <label>Марка/модель автомобиля:</label>
              <input v-model="booking.carModel" placeholder="BMW X5, Toyota Camry" required />
            </div>
            <div class="form-group">
              <label>Услуга:</label>
              <select v-model="booking.selectedService" required v-if="services.length > 0">
                <option value="">Выберите услугу</option>
                <option v-for="s in services" :key="s.name" :value="s.name">{{ s.name }}</option>
              </select>
              <div v-else style="padding: 10px; background-color: #f0f0f0; border-radius: 4px;">
                Загрузка услуг...
              </div>
            </div>
            <div class="form-group">
              <label>Дата:</label>
              <input type="date" v-model="booking.date" :min="today" required />
            </div>
            <div class="form-group">
              <label>Время:</label>
              <select v-model="booking.time" required>
                <option value="">Выберите время</option>
                <option v-for="t in timeSlots" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Комментарий:</label>
              <textarea v-model="booking.comments" placeholder="Описание проблемы или особых пожеланий (опционально)"></textarea>
            </div>
            <button type="submit" class="btn-submit">Записаться на прием</button>
          </form>
        </div>
        <aside class="booking-list">
          <h3>Ближайшие записи</h3>
          <div v-if="upcomingBookings.length === 0" class="empty-message">Записей нет</div>
          <div v-else class="bookings-list">
            <div v-for="r in upcomingBookings" :key="r.id" class="booking-item">
              <h4>{{ r.clientName }}</h4>
              <p><strong>Услуга:</strong> {{ r.service }}</p>
              <p><strong>Дата:</strong> {{ new Date(r.date).toLocaleDateString('ru-RU') }} {{ r.time }}</p>
              <p><strong>Автомобиль:</strong> {{ r.carModel }}</p>
              <p><strong>Стоимость:</strong> {{ r.total }} ₽</p>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <!-- АДМИНКА -->
    <AdminView v-if="user && user.role === 'admin'" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AdminView from './AdminView.vue'
import { currentUser } from '../composables/useAuth.js'
import useCart from '../composables/useCart'
import useCatalog from '../composables/useCatalog'
import useNotification from '../composables/useNotification'

const router = useRouter()
const user = computed(() => currentUser.value)
const { cartItems, saveCart, loadCart } = useCart()
const { services, parts, loadCatalog } = useCatalog()
const { success, error: showError } = useNotification()

// Данные
const records = ref([])
const recentlyAdded = ref(new Set()) // Временное состояние "только что добавлено"

// Фильтры
const searchTerm = ref('')
const typeFilter = ref('all')
const priceFrom = ref(0)
const priceTo = ref(10000)

// Бронирование
const booking = ref({
  clientName: '',
  clientPhone: '',
  clientEmail: '',
  carModel: '',
  selectedService: '',
  date: '',
  time: '',
  comments: ''
})
const today = new Date().toISOString().split('T')[0]
const timeSlots = Array.from({ length: 18 }, (_, i) => {
  const h = 9 + Math.floor(i / 2)
  const m = i % 2 === 0 ? '00' : '30'
  return `${h.toString().padStart(2, '0')}:${m}`
})

// Слайды
const slides = [
  '/assets/images/service1.jpg',
  '/assets/images/service2.jpg',
  '/assets/images/service3.jpg',
  '/assets/images/service4.jpg',
  '/assets/images/service5.jpg'
]

// Вычисляемые свойства
const filteredServices = computed(() => {
  if (typeFilter.value === 'part') return []
  return applyFilters(services.value)
})

const filteredParts = computed(() => {
  if (typeFilter.value === 'service') return []
  return applyFilters(parts.value)
})

function applyFilters(list) {
  const userEngineVolume = user.value?.car?.engineVolume || null
  return list.filter(item => {
    const matchesSearch = !searchTerm.value ||
      item.name.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.value.toLowerCase())
    const actualPrice = getPrice(item, userEngineVolume)
    const matchesPrice = actualPrice >= priceFrom.value && actualPrice <= priceTo.value
    return matchesSearch && matchesPrice
  })
}

const upcomingBookings = computed(() => {
  const now = new Date()
  return records.value
    .filter(r => new Date(r.date) >= now)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5)
})

// Методы
/**
 * Вычисляет цену на основе engineVolume пользователя
 * @param {Object} item - услуга или запчасть
 * @param {number} engineVolume - объём двигателя (опционально)
 * @returns {number} рассчитанная цена
 */
function getPrice(item, engineVolume = null) {
  // Если нет pricingRules или нет engineVolume, возвращаем базовую цену
  if (!item.pricingRules?.engineVolume || engineVolume === null) {
    return item.price || 0
  }

  // Ищем подходящий порог
  const pricing = item.pricingRules.engineVolume
  for (const tier of pricing) {
    if (engineVolume <= tier.upTo) {
      return tier.price
    }
  }
  
  // Если объём больше всех порогов, возвращаем цену последнего порога
  return pricing[pricing.length - 1]?.price || item.price || 0
}

function formatPrice(num) {
  return (num || 0).toLocaleString('ru-RU') + ' ₽'
}

function scrollTo(selector) {
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
}

function selectService(name) {
  booking.value.selectedService = name
}

async function addToCart(item) {
  const userId = user.value?.id
  if (!userId || user.value?.role !== 'user') return

  // Загружаем текущую корзину
  await loadCart()
  
  // Вычисляем цену с учётом engineVolume
  const userEngineVolume = user.value?.car?.engineVolume || null
  const actualPrice = getPrice(item, userEngineVolume)
  
  const found = cartItems.value.find(i => i.type === item.type && i.name === item.name)
  
  // Для услуг: игнорируем повторное добавление
  if (item.type === 'service' && found) {
    return
  }
  
  if (found) found.qty++
  else {
    // Сохраняем рассчитанную цену вместо базовой
    const cartItem = { ...item, price: actualPrice, qty: item.qty || 1 }
    cartItems.value.push(cartItem)
  }

  // Сохраняем корзину (это обновит счётчик в Header через useCart)
  await saveCart(cartItems.value)
  
  // Временно показываем "добавлено"
  const itemKey = `${item.type}-${item.name}`
  recentlyAdded.value.add(itemKey)
  
  // Через 1.5 секунды убираем этот статус
  setTimeout(() => {
    recentlyAdded.value.delete(itemKey)
  }, 1500)
}

function isRecentlyAdded(item) {
  const itemKey = `${item.type}-${item.name}`
  return recentlyAdded.value.has(itemKey)
}

async function deleteItem(id, type) {
  try {
    await fetch(`/api/items/${id}?type=${type}`, { method: 'DELETE' })
    await loadData()
  } catch (err) {
    console.error('Ошибка при удалении:', err);
  }
}

async function submitBooking() {
  try {
    const service = services.value.find(s => s.name === booking.value.selectedService)
    if (!service) {
      showError('Услуга не найдена')
      return
    }

    const userEngineVolume = user.value?.car?.engineVolume || null
    const serviceCost = getPrice(service, userEngineVolume)
    
    const partsCost = (service.parts || []).reduce((sum, pName) => {
      const p = parts.value.find(pp => pp.name === pName)
      if (!p) return sum  // Пропускаем если запчасть не найдена
      return sum + getPrice(p, userEngineVolume) 
    }, 0)

    const total = serviceCost + partsCost
    const record = { 
      ...booking.value, 
      service: service.name, 
      total,
      clientName: booking.value.clientName.trim(),
      clientPhone: booking.value.clientPhone.trim(),
      clientEmail: booking.value.clientEmail.trim(),
      carModel: booking.value.carModel.trim()
    }

    const res = await fetch('/api/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    })

    if (!res.ok) {
      throw new Error('Ошибка при отправке записи')
    }

    // Очищаем форму
    booking.value = {
      clientName: '',
      clientPhone: '',
      clientEmail: '',
      carModel: '',
      selectedService: '',
      date: '',
      time: '',
      comments: ''
    }
    
    success(`Вы успешно записаны! Стоимость: ${total} ₽`)
    await loadRecords()
  } catch (err) {
    console.error('Ошибка записи:', err)
    showError(err.message || 'Ошибка отправки записи')
  }
}

function resetFilters() {
  searchTerm.value = ''
  typeFilter.value = 'all'
  priceFrom.value = 0
  priceTo.value = 999999
}

async function loadRecords() {
  try {
    const res = await fetch('/api/records')
    if (res.ok) {
      records.value = await res.json()
    }
  } catch (err) {
    console.error('Ошибка загрузки записей:', err)
  }
}

// Загрузка данных
async function loadData() {
  try {
    await Promise.all([
      loadCatalog(),
      loadRecords()
    ])
  } catch (err) {
    console.error('Ошибка загрузки данных:', err)
  }
}

onMounted(async () => {
  await loadData()
})
</script>