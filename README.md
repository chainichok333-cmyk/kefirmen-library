# KEFIRMEN — онлайн-библиотека (Frontend)

Адаптивный (Mobile First) интерфейс системы Library Management System с тремя зонами: **гость**, **студент**, **администратор**.

**Стек:** React 18, Vite, React Router 6, Axios, чистый CSS (CSS-переменные, светлая/тёмная тема), lucide-react, qrcode, ESLint + Prettier.

## Установка и запуск

```bash
npm install
cp .env.example .env
npm run dev        # http://localhost:5173
npm run build      # production-сборка
npm run lint       # ESLint
npm run format     # Prettier
```

## Реальный API или моки

Режим задаётся в `.env`:

| Переменная       | Значение                    | Описание                          |
| ---------------- | --------------------------- | --------------------------------- |
| `VITE_API_URL`   | `http://localhost:8080/api` | Базовый URL бэкенда               |
| `VITE_USE_MOCKS` | `true` / `false`            | `true` — запросы обслуживают моки |

- **Моки:** `VITE_USE_MOCKS=true` — подключается axios-адаптер из `src/mocks/` с данными в памяти (задержка 350 мс).
- **Реальный API:** `VITE_USE_MOCKS=false` и укажите `VITE_API_URL`. Пути эндпоинтов собраны в `src/api/` —
  при расхождении с документацией бэкенда правьте только этот слой.

## Тестовые логины (режим моков)

| Роль         | Email               | Пароль     |
| ------------ | ------------------- | ---------- |
| ADMIN        | admin@kefirmen.kg   | admin123   |
| STUDENT      | student@kefirmen.kg | student123 |
| Заблокирован | blocked@kefirmen.kg | blocked123 |

QR-страница для проверки: `/books/qr/KF-1001`.

## Структура проекта

```
src/
  api/          # axios-клиент (interceptors: JWT, 401, ошибки) и запросы к эндпоинтам
  components/   # Button, Modal, Field, BookCard, BookBrowser, Pagination, Header...
  pages/        # Home, Catalog, Login, BookQr, BookDetails, Reader, Profile, 404, 403
  pages/admin/  # Dashboard, Books, Submissions, Categories, Students, Loans
  layouts/      # MainLayout (гость/студент), AdminLayout
  routes/       # AppRoutes, ProtectedRoute (проверка роли)
  store/        # Context: Auth, Theme, Toast
  hooks/        # useDebounce, useFetch
  utils/        # форматирование дат/денег, валидаторы, storage, CSV-экспорт
  mocks/        # данные и axios-адаптер для режима моков
  styles/       # global.css
```

## Как это работает

- Токен хранится в `localStorage`, подставляется в `Authorization` interceptor-ом.
- При ответе `401` — выход, редирект на `/login` и уведомление «Сессия истекла».
- Все ошибки API показываются тостами из одного места (interceptor → `ToastProvider`).
- Штрафы, доступность копий и статусы выдачи приходят с сервера, фронтенд их не считает
  (цвет срока — только визуальная подсветка по дате возврата).
- Роуты: гость → `/login`; студент на `/admin/*` видит 403; авторизованный на `/login` уходит в свою зону.

## Выполненные бонусы

- Сохранение прогресса чтения и закладки (`Ctrl + D`)
- Графики выдач по дням на дашборде (на CSS)
- Экспорт таблиц в CSV (книги, активные выдачи)
- Тёмная тема

## Дополнительно (v2)

- Поиск с кнопкой-крестиком (очистка текста, Esc) во всех списках
- Аватар: загрузка и удаление фото в профиле, показ в шапке и меню; клик по аватару открывает меню и профиль
- Умная пагинация `1 2 3 … N`
- Подвал с разделами и контактами библиотеки вместо блока «О библиотеке»
- Мобильная версия: бургер-меню, боковые панели (категории, профиль, админ, читалка) раскрываются по кнопке; проверено на ширинах 320–1440 px без горизонтальной прокрутки
- Страница уведомлений `/notifications`: счётчик в шапке, прочитано/не прочитано, удаление, переход к нужной странице
- Публикация своих книг `/publish`: пошаговая форма (информация → файлы → проверка), загрузка PDF и обложки drag-and-drop, статусы «На модерации / Опубликована / Отклонена»; администратор проверяет заявки на `/admin/submissions`

Не выполнено: QR-сканер камерой, бронирование, мультиязычность, TypeScript, тесты.

## Скриншоты

Добавьте скриншоты desktop и mobile в папку `docs/` и подключите здесь.

## Деплой

Подходит Vercel / Netlify (SPA-rewrites уже настроены в `vercel.json` и `public/_redirects`).
