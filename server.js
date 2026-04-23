// server.mjs
import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
// Не добавляем static здесь! Добавим его после всех API маршрутов

const DATA_DIR = path.join(process.cwd(), 'src', 'data');

// Вспомогательные функции
function readJSON(filename) {
  try {
    const fullPath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(fullPath)) return null;
    const data = fs.readFileSync(fullPath, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error(`Ошибка при чтении ${filename}:`, err);
    return null;
  }
}

function writeJSON(filename, data) {
  try {
    const fullPath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅ Файл сохранен: ${filename}`);
  } catch (err) {
    console.error(`❌ Ошибка при сохранении ${filename}:`, err);
    throw err;
  }
}

// ===== ИНИЦИАЛИЗАЦИЯ ПО УМОЛЧАНИЮ =====
function initDefaultData() {
  // Пользователи
  if (!fs.existsSync(path.join(DATA_DIR, 'users.json'))) {
    writeJSON('users.json', []);
  }

  // Каталог
  if (!fs.existsSync(path.join(DATA_DIR, 'items.json'))) {
    writeJSON('items.json', {
      services: [
        {
          id: 1,
          name: "Замена масла и фильтров",
          price: 2000,
          description: "Замена моторного масла и масляного фильтра",
          parts: ["Моторное масло 5W-30", "Масляный фильтр"]
        }
      ],
      parts: [
        {
          id: 1,
          name: "Моторное масло 5W-30",
          price: 1500,
          description: "Синтетическое масло, объём 4л"
        }
      ]
    });
  }

  // Записи
  if (!fs.existsSync(path.join(DATA_DIR, 'records.json'))) {
    writeJSON('records.json', []);
  }

  // Заказы
  if (!fs.existsSync(path.join(DATA_DIR, 'orders.json'))) {
    writeJSON('orders.json', []);
  }
}

initDefaultData();

// ===== API: Получить каталог =====
app.get('/api/items', (req, res) => {
  try {
    const items = readJSON('items.json') || { services: [], parts: [] };
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка загрузки каталога' });
  }
});

// ===== API: Получить пользователей =====
app.get('/api/users', (req, res) => {
  try {
    const users = readJSON('users.json') || [];
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка загрузки пользователей' });
  }
});

// ===== API: Регистрация =====
app.post('/api/register', (req, res) => {
  try {
    const { name, email, password, carModel, engineVolume } = req.body;
    let users = readJSON('users.json') || [];
    if (users.some(u => u.email === email)) {
      return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    }
    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
      role: 'user',
      car: {
        model: carModel,
        engineVolume: engineVolume
      }
    };
    users.push(newUser);
    writeJSON('users.json', users);
    res.json({ message: 'Регистрация успешна', user: newUser });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
});

// ===== API: Вход =====
app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(`🔐 Попытка входа: email=${email}, password=${password}`);
    const users = readJSON('users.json') || [];
    console.log(`Пользователей в БД: ${users.length}`);
    if (users.length > 0) {
      console.log('Пользователи в БД:', users.map(u => ({ email: u.email, password: u.password })));
    }
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      console.log(`❌ Пользователь не найден`);
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }
    console.log(`✅ Вход успешен:`, user);
    res.json({ message: 'Вход выполнен', user });
  } catch (err) {
    console.error('❌ Ошибка входа:', err);
    res.status(500).json({ error: 'Ошибка входа' });
  }
});

// ===== API: Удаление товара по ID =====
app.delete('/api/items/:id', (req, res) => {
  try {
    const idParam = req.params.id;
    const type = req.query.type;
    const idNum = Number(idParam);
    
    console.log(`🗑️ DELETE /api/items/${idParam}?type=${type}`);
    console.log(`Ищу ID: ${idNum} (тип: ${typeof idNum}), type=${type}`);
    
    const items = readJSON('items.json') || { services: [], parts: [] };
    
    if (type === 'service') {
      console.log(`Услуги ДО: ${items.services.map(s => s.id).join(', ')}`);
      items.services = items.services.filter(s => s.id !== idNum);
      console.log(`Услуги ПОСЛЕ: ${items.services.map(s => s.id).join(', ')}`);
    } else if (type === 'part') {
      console.log(`Запчасти ДО: ${items.parts.map(p => p.id).join(', ')}`);
      items.parts = items.parts.filter(p => p.id !== idNum);
      console.log(`Запчасти ПОСЛЕ: ${items.parts.map(p => p.id).join(', ')}`);
    } else {
      return res.status(400).json({ error: 'Неверный тип' });
    }
    
    writeJSON('items.json', items);
    res.json({ message: 'Товар удалён' });
  } catch (err) {
    console.error('❌ Ошибка удаления:', err);
    res.status(500).json({ error: 'Ошибка удаления' });
  }
});

// ===== API: Запись на приём =====
app.post('/api/booking', (req, res) => {
  try {
    const record = req.body;
    const records = readJSON('records.json') || [];
    records.push({
      ...record,
      id: Date.now(),
      createdAt: new Date().toISOString()
    });
    writeJSON('records.json', records);
    res.json({ message: 'Запись создана', id: record.id });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка записи' });
  }
});

// ===== API: Получить все записи =====
app.get('/api/records', (req, res) => {
  try {
    const records = readJSON('records.json') || [];
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка загрузки записей' });
  }
});

// ===== API: Удалить запись по ID =====
app.delete('/api/records/:id', (req, res) => {
  try {
    const { id } = req.params;
    let records = readJSON('records.json') || [];
    records = records.filter(r => r.id != id); // != для строк/чисел
    writeJSON('records.json', records);
    res.json({ message: 'Запись удалена' });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка удаления записи' });
  }
});

// ===== API: Очистить все записи =====
app.delete('/api/records', (req, res) => {
  try {
    writeJSON('records.json', []);
    res.json({ message: 'Все записи удалены' });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка очистки' });
  }
});

// ===== API: Получить корзину (только для авторизованного пользователя) =====
app.get('/api/cart/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId || isNaN(userId)) {
      return res.status(400).json({ error: 'Неверный ID пользователя' });
    }
    const cart = readJSON(`cart_${userId}.json`) || [];
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка загрузки корзины' });
  }
});

// ===== API: Сохранить корзину =====
app.post('/api/cart/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId || isNaN(userId)) {
      return res.status(400).json({ error: 'Неверный ID пользователя' });
    }
    writeJSON(`cart_${userId}.json`, req.body);
    res.json({ message: 'Корзина сохранена' });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка сохранения корзины' });
  }
});

// ===== API: Создать заказ =====
app.post('/api/orders', (req, res) => {
  try {
    console.log('📨 Получен запрос на создание заказа:', req.body);
    const { items, servicesCost, partsCost, total, userName, userEmail, userPhone, carModel, userId } = req.body;
    
    if (!userId) {
      console.log('❌ Ошибка: отсутствует userId');
      return res.status(400).json({ error: 'Отсутствует ID пользователя' });
    }
    if (!items || items.length === 0) {
      console.log('❌ Ошибка: пустой список товаров');
      return res.status(400).json({ error: 'Товары отсутствуют' });
    }

    // Создаем заказ
    const order = {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      items,
      servicesCost,
      partsCost,
      total,
      userName,
      userEmail,
      userPhone,
      carModel,
      userId,
      status: 'pending'
    };

    // Сохраняем в основной файл заказов
    let orders = readJSON('orders.json') || [];
    orders.push(order);
    writeJSON('orders.json', orders);

    // Также сохраняем отдельный файл для каждого заказа
    writeJSON(`order_${order.id}.json`, order);

    console.log(`✅ Заказ создан: #${order.id} для пользователя ${userEmail}`);

    res.json({ 
      message: 'Заказ успешно создан', 
      order 
    });
  } catch (err) {
    console.error('❌ Ошибка создания заказа:', err);
    res.status(500).json({ error: 'Ошибка при создании заказа: ' + err.message });
  }
});

// ===== API: Получить заказы пользователя =====
app.get('/api/orders/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const orders = readJSON('orders.json') || [];
    const userOrders = orders.filter(o => o.userId == userId);
    res.json(userOrders);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка загрузки заказов' });
  }
});

// ===== API: Удалить заказ =====
app.delete('/api/orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    let orders = readJSON('orders.json') || [];
    const before = orders.length;
    orders = orders.filter(o => o.id != id);

    if (orders.length === before) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    writeJSON('orders.json', orders);

    const orderFile = path.join(DATA_DIR, `order_${id}.json`);
    if (fs.existsSync(orderFile)) {
      fs.unlinkSync(orderFile);
      console.log(`Файл заказа удалён: order_${id}.json`);
    }

    res.json({ message: 'Заказ отменён' });
  } catch (err) {
    console.error('Ошибка при удалении заказа:', err);
    res.status(500).json({ error: 'Ошибка при удалении заказа' });
  }
});

// ===== API: Получить все заказы (для админа) =====
app.get('/api/orders', (req, res) => {
  try {
    const orders = readJSON('orders.json') || [];
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка загрузки заказов' });
  }
});

// ===== API: Добавить товар/услугу =====
app.post('/api/items', (req, res) => {
  try {
    const { type, name, price, description, parts, image } = req.body;
    if (!type || !name || !price || !description) {
      return res.status(400).json({ error: 'Все поля обязательны' });
    }
    const items = readJSON('items.json') || { services: [], parts: [] };
    const newItem = {
      id: Date.now(),
      name,
      price: Number(price),
      description
    };
    if (type === 'service') {
      newItem.parts = (parts || '').split('\n').map(p => p.trim()).filter(p => p);
      items.services.push(newItem);
    } else if (type === 'part') {
      if (image) newItem.image = image;
      items.parts.push(newItem);
    } else {
      return res.status(400).json({ error: 'Неверный тип' });
    }
    writeJSON('items.json', items);
    res.json({ message: 'Товар добавлен', item: newItem });
  } catch (err) {
    console.error('Ошибка добавления товара:', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// ===== ОБРАБОТЧИК ОШИБОК =====
app.use((err, req, res, next) => {
  console.error('❌ Необработанная ошибка:', err);
  res.status(500).json({ 
    error: 'Ошибка сервера',
    message: err.message 
  });
});

// ===== СТАТИЧЕСКИЕ ФАЙЛЫ (в конце, после всех API маршрутов) =====
// В production используем собранный dist
app.use(express.static(path.join(process.cwd(), 'dist')));

// SPA fallback для всех остальных маршрутов - перенаправляем на index.html
app.use((req, res) => {
  const indexPath = path.join(process.cwd(), 'dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ error: 'Приложение не собрано. Выполните: npm run build' });
  }
});

// Запуск
app.listen(PORT, () => {
  console.log(`✅ Сервер запущен на http://localhost:${PORT}`);
});