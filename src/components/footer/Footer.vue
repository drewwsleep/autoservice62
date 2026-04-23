<template>
  <footer>
    <div class="footer-container">
      <div class="footer-section company">
        <h3>О компании</h3>
        <ul>
          <li><a href="#" @click.prevent="openModal('team')" class="modal-link">Наша команда</a></li>
          <li><a href="#" @click.prevent="openModal('projects')" class="modal-link">Проекты</a></li>
          <li><a href="#" @click.prevent="openModal('faq')" class="modal-link">Вопрос-ответ</a></li>
          <li><a href="#" @click.prevent="openModal('reviews')" class="modal-link">Отзывы</a></li>
        </ul>
      </div>
      <div class="footer-section contacts">
        <h3>Контакты</h3>
        <address>
          <p><span>📍 г. Рязань, ул. Пушкина, стр. 1</span></p>
          <p><span>📞 +7 (4912) 62-62-62</span></p>
          <p>✉️ <a href="mailto:garage62@mail.ru">garage62@mail.ru</a></p>
          <p>
            📱 <a href="https://t.me/garage62" target="_blank">Telegram</a>
          </p>
          <p>
            💬 <a href="https://vk.com/garage62" target="_blank">VK</a>
          </p>
        </address>
      </div>
      <div class="footer-section map">
        <h3>Схема проезда</h3>
        <img src="/assets/images/map.jpg" alt="Карта проезда к Garage62" class="map-img" />
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; 2025 Garage62. Премиальный автосервис в Рязани.</p>
    </div>

    <!-- Модальное окно "Наша команда" -->
    <div v-if="activeModal === 'team'" @click="closeModal" class="info-modal">
      <div class="modal-content" @click.stop>
        <button @click="closeModal" class="modal-close">&times;</button>
        <h2>Наша команда</h2>
        <div class="modal-body">
          <p>Garage62 — это команда опытных специалистов в сфере автомобильного сервиса с общим стажем более 50 лет.</p>
          <div class="team-members">
            <div class="member">
              <h3>Иван Петров</h3>
              <p><strong>Должность:</strong> Главный механик</p>
              <p>Специалист по диагностике и ремонту двигателей. Опыт работы: 15 лет.</p>
            </div>
            <div class="member">
              <h3>Мария Сидорова</h3>
              <p><strong>Должность:</strong> Администратор</p>
              <p>Занимается организацией записей и координацией работы сервиса. Опыт: 8 лет.</p>
            </div>
            <div class="member">
              <h3>Александр Иванов</h3>
              <p><strong>Должность:</strong> Мастер по кузову</p>
              <p>Специалист по работе с кузовом и покраске. Опыт работы: 12 лет.</p>
            </div>
            <div class="member">
              <h3>Екатерина Васильева</h3>
              <p><strong>Должность:</strong> Электромонтер</p>
              <p>Занимается электросистемами и электроникой автомобилей. Опыт: 10 лет.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Модальное окно "Проекты" -->
    <div v-if="activeModal === 'projects'" @click="closeModal" class="info-modal">
      <div class="modal-content" @click.stop>
        <button @click="closeModal" class="modal-close">&times;</button>
        <h2>Наши проекты</h2>
        <div class="modal-body">
          <p>Garage62 реализует различные проекты по модернизации и обслуживанию автомобилей:</p>
          <ul class="projects-list">
            <li>
              <strong>Программа лояльности</strong> — 10% скидка на повторное обслуживание постоянным клиентам
            </li>
            <li>
              <strong>Комплексная диагностика</strong> — полная проверка всех систем автомобиля с подробным отчётом
            </li>
            <li>
              <strong>Сервис "Выезд на место"</strong> — диагностика и мелкий ремонт прямо на дороге (в радиусе 20 км)
            </li>
            <li>
              <strong>Программа профилактики</strong> — сезонное обслуживание для продления срока службы авто
            </li>
            <li>
              <strong>Школа водителей</strong> — курсы экономичного вождения и правил техобслуживания
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Модальное окно "Вопрос-ответ" -->
    <div v-if="activeModal === 'faq'" @click="closeModal" class="info-modal">
      <div class="modal-content" @click.stop>
        <button @click="closeModal" class="modal-close">&times;</button>
        <h2>Часто задаваемые вопросы</h2>
        <div class="modal-body">
          <div class="faq-item">
            <h4>Как записаться на обслуживание?</h4>
            <p>Вы можете записаться прямо через наш сайт в разделе "Запись", позвонить по номеру +7 (4912) 62-62-62 или написать в Telegram.</p>
          </div>
          <div class="faq-item">
            <h4>Даёте ли вы гарантию на работы?</h4>
            <p>Да, все наши работы гарантированы на 6 месяцев. Если проблема повторится, мы переделаем работу бесплатно.</p>
          </div>
          <div class="faq-item">
            <h4>Какие запчасти вы используете?</h4>
            <p>Мы работаем только с оригинальными и проверенными аналогами запчастей. По желанию клиента можем установить собственные запчасти.</p>
          </div>
          <div class="faq-item">
            <h4>Есть ли парковка?</h4>
            <p>Да, у нас есть просторная парковка и зона ожидания с Wi-Fi, кофе и журналами.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Модальное окно "Отзывы" -->
    <div v-if="activeModal === 'reviews'" @click="closeModal" class="info-modal">
      <div class="modal-content" @click.stop>
        <button @click="closeModal" class="modal-close">&times;</button>
        <h2>Отзывы наших клиентов</h2>
        <div class="modal-body">
          <div class="review">
            <div class="review-header">
              <strong>Петр Смирнов</strong>
              <span class="review-rating">★★★★★</span>
            </div>
            <p>"Отличный сервис! Мастера быстро нашли проблему и отремонтировали её на совесть. Цены честные, рекомендую!"</p>
          </div>
          <div class="review">
            <div class="review-header">
              <strong>Елена Кузнецова</strong>
              <span class="review-rating">★★★★★</span>
            </div>
            <p>"Проходила техническое обслуживание. Профессиональный подход, чистота в мастерской, вежливый персонал. Спасибо!"</p>
          </div>
          <div class="review">
            <div class="review-header">
              <strong>Дмитрий Волков</strong>
              <span class="review-rating">★★★★☆</span>
            </div>
            <p>"Хороший сервис, но хотелось бы более удобного расписания работы. В целом доволен качеством работ."</p>
          </div>
          <div class="review">
            <div class="review-header">
              <strong>Анна Орлова</strong>
              <span class="review-rating">★★★★★</span>
            </div>
            <p>"Спасибо команде Garage62! Обратилась со сложной проблемой, справились быстро и профессионально. Буду клиентом!"</p>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref } from 'vue'

const activeModal = ref(null)

const openModal = (modalName) => {
  activeModal.value = modalName
  document.body.style.overflow = 'hidden'
}

const closeModal = () => {
  activeModal.value = null
  document.body.style.overflow = 'auto'
}
</script>