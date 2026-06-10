# LinguaFlow — Платформа для Вивчення Англійської Мови

Повноцінний веб-застосунок для вивчення англійської мови з адаптивною оцінкою навичок.

## Технологічний Стек

**Frontend:** React 18 · TypeScript · Vite · TailwindCSS · Framer Motion · Recharts · React Router  
**Backend:** Node.js · Express.js · TypeScript · JWT Auth · bcrypt  
**База даних:** PostgreSQL 16 · Sequelize ORM · Umzug migrations

## Структура Проєкту

```
Project/
├── frontend/                 # React + Vite + TypeScript
│   └── src/
│       ├── features/         # Сторінки за функціональністю
│       ├── components/       # Повторно використовувані UI-компоненти
│       ├── contexts/         # Auth context
│       ├── services/         # Шар API-сервісів
│       └── types/            # TypeScript типи
└── backend/                  # Node.js + Express + TypeScript
    ├── src/
    │   ├── config/           # Налаштування Sequelize
    │   ├── controllers/
    │   ├── models/           # Sequelize моделі (10 моделей)
    │   ├── services/
    │   ├── routes/
    │   ├── middleware/
    │   ├── types/            # Спільні enum-и
    │   └── utils/
    ├── migrations/           # Umzug TypeScript міграції (001–010)
    ├── seeders/              # Сідер демо-даних
    └── docker-compose.yml
```

---

## Встановлення PostgreSQL (без Docker)

Якщо на вашому комп'ютері **не встановлено Docker**, встановіть PostgreSQL безпосередньо:

### Windows

**Крок 1 — Завантаження**

Перейдіть на офіційний сайт PostgreSQL:  
**https://www.postgresql.org/download/windows/**  
Натисніть «Download the installer» → оберіть версію **16.x** → Windows x86-64.

**Крок 2 — Встановлення**

Запустіть завантажений файл `.exe` і дотримуйтесь інструкцій майстра встановлення:
- Компоненти: залиште все за замовчуванням (PostgreSQL Server, pgAdmin 4, Stack Builder, Command Line Tools)
- Директорія даних: залиште за замовчуванням
- **Пароль суперкористувача (postgres):** придумайте і запам'ятайте (наприклад, `postgres`)
- Порт: `5432` (за замовчуванням)
- Locale: залиште за замовчуванням
- Натисніть «Next» і дочекайтесь завершення встановлення

**Крок 3 — Створення бази даних і користувача**

Після встановлення відкрийте **SQL Shell (psql)**:
- Пуск → PostgreSQL 16 → SQL Shell (psql)
- Server: `localhost` (Enter)
- Database: `postgres` (Enter)
- Port: `5432` (Enter)
- Username: `postgres` (Enter)
- Password: *(введіть пароль, заданий при встановленні)*

Виконайте наступні команди:

```sql
CREATE USER linguaflow WITH PASSWORD 'linguaflow_password';
CREATE DATABASE linguaflow OWNER linguaflow;
GRANT ALL PRIVILEGES ON DATABASE linguaflow TO linguaflow;
```

**Крок 4 — Перевірка**

PostgreSQL працює як служба Windows і запускається автоматично при старті системи.  
Перевірити можна через Диспетчер завдань → вкладка «Служби» → знайти `postgresql-x64-16`.

Файл `backend/.env` вже налаштований на роботу з цими даними — нічого змінювати не потрібно.

---

## Швидкий Старт

### 1. Передумови

- Node.js 18+
- PostgreSQL 16 (встановіть за інструкцією вище **або** через Docker)
- npm

### 2. Запуск PostgreSQL

**Варіант A — PostgreSQL встановлено напряму** (за інструкцією вище):  
База даних вже запущена як служба Windows — додаткових дій не потрібно.

**Варіант B — через Docker** (якщо встановлено Docker Desktop):

```bash
cd backend

# Запустити PostgreSQL-контейнер
npm run docker:up

# Зачекати ~5 секунд і перевірити:
docker ps
```

### 3. Налаштування Backend

```bash
cd backend

# Встановити залежності
npm install

# Налаштувати змінні середовища
cp .env.example .env
# Значення за замовчуванням вже відповідають налаштуванням — змін не потрібно

# Запустити міграції (створить усі таблиці)
npm run db:migrate

# Наповнити демо-даними
npm run db:seed

# Запустити сервер розробки
npm run dev
```

Backend запуститься на **http://localhost:5000**

### 4. Налаштування Frontend

```bash
cd frontend

# Встановити залежності
npm install

# Запустити сервер розробки
npm run dev
```

Frontend запуститься на **http://localhost:5173**

---

## Змінні Середовища

Скопіюйте `backend/.env.example` у `backend/.env`. Значення за замовчуванням вже налаштовані для локальної розробки.

| Змінна         | Значення за замовч.   | Опис                               |
|----------------|-----------------------|------------------------------------|
| `DB_HOST`      | `localhost`           | Хост PostgreSQL                    |
| `DB_PORT`      | `5432`                | Порт PostgreSQL                    |
| `DB_NAME`      | `linguaflow`          | Назва бази даних                   |
| `DB_USER`      | `linguaflow`          | Користувач БД                      |
| `DB_PASSWORD`  | `linguaflow_password` | Пароль БД                          |
| `DB_SSL`       | `false`               | Увімкнути SSL (для продакшну: true)|
| `JWT_SECRET`   | *(задати обов'язково)*| Секрет для підпису JWT             |
| `PORT`         | `5000`                | Порт API-сервера                   |

---

## Команди Бази Даних

```bash
# Запустити всі відкладені міграції
npm run db:migrate

# Відкотити останню міграцію
npm run db:migrate:undo

# Відкотити всі міграції
npm run db:migrate:undo:all

# Показати статус міграцій
npm run db:migrate:status

# Наповнити демо-даними (ідемпотентно — безпечно запускати повторно)
npm run db:seed

# Міграції + сід одною командою
npm run db:setup

# Docker-помічники (якщо використовується Docker)
npm run docker:up       # Запустити PostgreSQL
npm run docker:down     # Зупинити PostgreSQL
npm run docker:reset    # Зупинити, видалити томи, перезапустити, мігрувати, наповнити
```

---

## Демо-Акаунти

Після виконання `npm run db:seed` доступні наступні акаунти:

| Роль          | Email                | Пароль   |
|---------------|----------------------|----------|
| Адміністратор | admin@linguaflow.com | admin123 |
| Користувач    | demo@linguaflow.com  | demo123  |

---

## Функціональність

### Для Користувачів
- **Тест розміщення** — 20 питань адаптивного тесту за 4 навичками
- **Дашборд** — XP, серія днів, прогрес навичок, графіки, рекомендації
- **Уроки** — перегляд і фільтрація за навичкою / рівнем
- **Виконання вправ** — множинний вибір, заповнення пропусків, зіставлення, розуміння тексту
- **Аналітика прогресу** — графіки на Recharts (XP у часі, Radar, Bar)
- **Гейміфікація** — система XP, рівні (5 рівнів), щоденні серії, 10 досягнень
- **Профіль** — перегляд досягнень, редагування імені/аватару/пароля

### Для Адміністраторів
- Загальна статистика платформи
- Управління користувачами та ролями
- CRUD для уроків і вправ

---

## REST API

### Автентифікація
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
```

### Користувачі
```
GET    /api/users/profile
PUT    /api/users/profile
```

### Тести
```
GET    /api/tests/placement
POST   /api/tests/placement/submit
GET    /api/tests/results
```

### Вправи
```
GET    /api/exercises/lessons
GET    /api/exercises/lessons/:id
GET    /api/exercises
POST   /api/exercises/submit
```

### Прогрес
```
GET    /api/progress
```

### Адмін (потребує ролі ADMIN)
```
GET    /api/admin/stats
GET    /api/admin/users
PATCH  /api/admin/users/:id/role
POST   /api/admin/lessons
PUT    /api/admin/lessons/:id
DELETE /api/admin/lessons/:id
POST   /api/admin/exercises
PUT    /api/admin/exercises/:id
DELETE /api/admin/exercises/:id
```

---

## Система Навичок

| Навичка    | Опис                                          |
|------------|-----------------------------------------------|
| Vocabulary | Знання слів, визначення, контекстне вживання  |
| Grammar    | Часи, умовні речення, синтаксичні правила      |
| Reading    | Розуміння тексту, умовиводи, головна думка    |
| Listening  | Розуміння діалогів, інтонація, ідіоми         |

Кожна навичка має незалежний рахунок (0–100%) та рівень (Beginner → Advanced).

---

## Система Рівнів

| Рівень             | Потрібно XP |
|--------------------|-------------|
| Beginner           | 0           |
| Elementary         | 500         |
| Intermediate       | 1 500       |
| Upper-Intermediate | 3 500       |
| Advanced           | 7 000       |

---

## Схема Бази Даних

10 Sequelize-моделей з повними зв'язками:

`User` → `SkillProgress`, `TestResult`, `ExerciseAttempt`, `UserActivity`, `UserAchievement`  
`Lesson` → `Exercise` → `ExerciseAttempt`  
`Achievement` → `UserAchievement`  
`PlacementQuestion` (незалежна)

Міграції пронумеровані від `001` до `010` та керуються **Umzug v3** (TypeScript-нативний, без компільованого JS).

---

## Збірка для Продакшну

```bash
# Backend
cd backend && npm run build
node dist/index.js

# Frontend
cd frontend && npm run build
# Роздавайте папку dist/ через nginx або будь-який статичний сервер
```

---

Дипломний проєкт — Повноцінна платформа для вивчення англійської мови
