// src/composables/useAuth.js
import { ref, computed, onMounted } from 'vue';

// === ЕДИНСТВЕННЫЙ ИСТОЧНИК ПРАВДЫ ===
const currentUser = ref(null);
const CURRENT_USER_KEY = 'currentUser';

// Загружаем пользователя один раз при старте приложения
function loadCurrentUser() {
  const storedUser = localStorage.getItem(CURRENT_USER_KEY);
  if (storedUser) {
    try {
      currentUser.value = JSON.parse(storedUser);
    } catch (e) {
      console.error('Ошибка парсинга пользователя:', e);
      logout();
    }
  }
}

// Функции
const login = async (email, password) => {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Ошибка входа');
  const data = await res.json();
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(data.user));
  currentUser.value = data.user; // 👈 Обновляем ГЛОБАЛЬНЫЙ ref
  return data.user;
};

const register = async (userData) => {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Ошибка регистрации');
  const data = await res.json();
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(data.user));
  currentUser.value = data.user; // 👈 Обновляем ГЛОБАЛЬНЫЙ ref
  return data.user;
};

const logout = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
  currentUser.value = null;
};

// Вычисляемые свойства
const isUser = computed(() => currentUser.value?.role === 'user');
const isAdmin = computed(() => currentUser.value?.role === 'admin');

// Загружаем при первом импорте
loadCurrentUser();

// Default export - функция composable
export default function useAuth() {
  return {
    currentUser,
    isUser,
    isAdmin,
    login,
    register,
    logout
  };
}

// Named exports для прямого использования
export {
  currentUser,
  isUser,
  isAdmin,
  login,
  register,
  logout
};