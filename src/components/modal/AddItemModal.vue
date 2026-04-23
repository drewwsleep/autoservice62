<template>
  <div v-if="visible" class="modal-overlay" @click.self="close">
    <div class="modal-content">
      <h3>Добавить новый товар</h3>
      <form id="addItemForm" @submit.prevent="submitForm">
        <div class="form-group">
          <label for="itemType">Тип:</label>
          <select id="itemType" v-model="formData.type" required @change="onTypeChange">
            <option value="part">Запчасть</option>
            <option value="service">Услуга</option>
          </select>
        </div>
        <div class="form-group">
          <label for="itemName">Название:</label>
          <input 
            id="itemName" 
            v-model="formData.name" 
            type="text" 
            placeholder="Название" 
            required 
          />
        </div>
        <div class="form-group">
          <label for="itemPrice">Цена (₽):</label>
          <input 
            id="itemPrice" 
            v-model.number="formData.price" 
            type="number" 
            min="0" 
            placeholder="Цена" 
            required 
          />
        </div>
        <div class="form-group">
          <label for="itemDesc">Описание:</label>
          <textarea 
            id="itemDesc" 
            v-model="formData.description" 
            placeholder="Описание" 
            required
          ></textarea>
        </div>
        <!-- Для услуги: список запчастей -->
        <div v-if="formData.type === 'service'" id="serviceParts" class="form-group">
          <label for="itemParts">Включает (запчасти, по одной на строку):</label>
          <textarea 
            id="itemParts" 
            v-model="formData.parts" 
            placeholder="Масло 5W-30
Фильтр масляный"
          ></textarea>
        </div>
        <!-- Для запчасти: изображение -->
        <div v-if="formData.type === 'part'" id="partImage" class="form-group">
          <label for="itemImage">Ссылка на фото (опционально):</label>
          <input 
            id="itemImage" 
            v-model="formData.image" 
            type="url" 
            placeholder="https://example.com/image.jpg или /assets/images/image.jpg" 
          />
        </div>
        <div class="modal-buttons">
          <button id="submitBtn" type="submit" class="btn-admin">Добавить</button>
          <button id="closeModal" type="button" @click="close" class="btn-danger">Отмена</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import useNotification from '../../composables/useNotification'

const visible = defineModel('visible', { type: Boolean, default: false })
const emit = defineEmits(['item-added'])
const { success, error } = useNotification()

const formData = ref({
  type: 'part',
  name: '',
  price: 0,
  description: '',
  parts: '',
  image: ''
})

const onTypeChange = () => {
  // При смене типа очищаем соответствующие поля
  if (formData.value.type === 'service') {
    formData.value.image = ''
  } else {
    formData.value.parts = ''
  }
}

const submitForm = async () => {
  try {
    const data = {
      type: formData.value.type,
      name: formData.value.name.trim(),
      price: formData.value.price,
      description: formData.value.description.trim(),
      parts: formData.value.parts || '',
      image: formData.value.image?.trim() || ''
    }

    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    const responseData = await res.json()

    if (!res.ok) {
      throw new Error(responseData.error || 'Ошибка добавления')
    }

    emit('item-added', responseData.item)
    visible.value = false
    resetForm()
    success('Товар успешно добавлен!')
  } catch (err) {
    console.error('Ошибка добавления товара:', err)
    error('Не удалось добавить товар: ' + (err.message || 'ошибка'))
  }
}

const resetForm = () => {
  formData.value = {
    type: 'part',
    name: '',
    price: 0,
    description: '',
    parts: '',
    image: ''
  }
}

const close = () => {
  visible.value = false
}
</script>