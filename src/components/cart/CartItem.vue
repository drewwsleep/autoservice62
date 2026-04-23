<template>
  <div class="cart-item">
    <img v-if="item.image" :src="item.image" :alt="item.name" class="cart-item-image" />
    <div v-else-if="item.type === 'service'" class="cart-item-icon">⚙️</div>
    <div class="item-info">
      <strong>{{ item.name }}</strong>
      <div class="item-meta">
        {{ item.type === 'service' ? 'Услуга' : 'Запчасть' }} — {{ formatPrice(item.price) }}
      </div>
    </div>
    <div class="item-controls">
      <template v-if="item.type === 'part'">
        <button @click="decrease" class="btn-admin btn-decrease">−</button>
        <span class="item-qty">{{ item.qty }}</span>
        <button @click="increase" class="btn-admin btn-increase">+</button>
      </template>
      <button @click="remove" class="btn-remove btn-delete-record">Удалить</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  item: { type: Object, required: true }
})
const emit = defineEmits(['update', 'remove'])

const formatPrice = (num) => (num || 0).toLocaleString('ru-RU') + ' ₽'

const increase = () => emit('update', { ...props.item, qty: props.item.qty + 1 })
const decrease = () => {
  if (props.item.qty > 1) emit('update', { ...props.item, qty: props.item.qty - 1 })
  else emit('remove')
}
const remove = () => emit('remove')
</script>