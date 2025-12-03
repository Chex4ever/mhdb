# 🏥 Учет Медицинских Историй Болезни (<MedHistoryDataBase>)

Веб-приложение для учета медицинских историй болезни с интеграцией МИС

# 📁 Структура проекта

### Frontend (React + TypeScript + Ant Design)

```text
src/
├── components/              # Переиспользуемые компоненты
│   ├── Layout/             # Основная раскладка приложения
│   │   ├── Layout.tsx      # Главная раскладка с навигацией
│   │   └── Layout.css      # Стили раскладки
│   ├── SearchBar/          # Компонент поиска
│   │   ├── SearchBar.tsx   # Расширенный поиск с фильтрами
│   │   └── SearchBar.css   # Стили поиска
│   └── MedicalHistoryTable/ # Таблица историй болезни
│       ├── MedicalHistoryTable.tsx # Таблица с сортировкой и действиями
│       └── MedicalHistoryTable.css # Стили таблицы
├── pages/                  # Страницы приложения
│   ├── Dashboard/          # Главная страница
│   │   ├── Dashboard.tsx   # Дашборд со статистикой
│   │   └── Dashboard.css   # Стили дашборда
│   ├── MedicalHistoryList/ # Список историй
│   │   ├── MedicalHistoryList.tsx # Табличное представление
│   │   └── MedicalHistoryList.css
│   ├── MedicalHistoryDetail/ # Детали ИБ
│   │   ├── MedicalHistoryDetail.tsx # Полная информация об ИБ
│   │   └── MedicalHistoryDetail.css
│   ├── PatientList/        # Список пациентов
│   │   ├── PatientList.tsx # Управление пациентами
│   │   └── PatientList.css
│   ├── SearchPage/         # Страница поиска
│   │   ├── SearchPage.tsx  # Расширенный поиск
│   │   └── SearchPage.css
│   └── ImportPage/         # Импорт данных
│       ├── ImportPage.tsx  # Импорт из МИС
│       └── ImportPage.css
├── services/               # Сервисы для работы с API
│   ├── api.ts              # Конфигурация axios
│   └── medicalHistoryService.ts # Все методы для работы с ИБ и пациентами
├── types/                  # TypeScript типы
│   └── index.ts            # Интерфейсы: MedicalHistory, Patient, и др.
│
├── utils/                  # Вспомогательные функции
│   └── constants.ts        # Константы приложения
│
└── App.tsx                 # Корневой компонент
```

### Backend (FastAPI + PostgreSQL)

```text
backend/
├── alembic/                  # миграции базы данных
│   ├── versions/
│   ├── env.py
│   └── alembic.ini
├── app/
│   ├── __init__.py
│   ├── main.py               # Точка входа FastAPI приложения
│   ├── core/                 # Настройки и конфигурация
│   │   ├── config.py         # Конфигурация приложения
│   │   └── database.py       # Настройка базы данных
│   ├── models/               # SQLAlchemy модели
│   │   ├── base.py           # Базовая модель
│   │   ├── medhistory.py     # Модель истории болезни
│   │   └── patient.py        # Модель пациента
│   ├── schemas/              # Pydantic схемы
│   │   ├── medhistory.py     # Схемы для ИБ
│   │   └── patient.py        # Схемы для пациентов
│   ├── crud/                 # CRUD операции
│   │   ├── medhistory.py     # Операции с ИБ
│   │   └── patient.py        # Операции с пациентами
│   ├── api/                  # API endpoints
│   │   ├── __init__.py
│   │   ├── endpoints/        # роутеры по сущностям
│   │   │   ├── __init__.py
│   │   │   ├── medhistory.py # API для ИБ
│   │   │   └── patient.py    # API для пациентов
│   │   ├── api.py            # Маршрутизация API
│   │   └── dependencies.py   # зависимости (аутентификация и т.д.)
│   └── db/                   # Утилиты базы данных
│       └── session.py        # Сессии БД
├── .env
├── migrations/            # Миграции базы данных (Alembic)
├── requirements.txt       # Зависимости Python
└── Dockerfile             # Конфигурация Docker
```

## База данных (PostgreSQL)

exs2.sql (Исходная схема БД) включает таблицы:

- exs.medhistory # Основная таблица историй болезни
- exs.patient # Пациенты
- exs.medhistory_movement # Перемещения ИБ
- exs.smo # Страховые организации
- exs.request_for_selection # Запросы на выборку
- exs.retention # Удержания
- exs.mek # МЭК (медико-экономический контроль)

### Enums

exs.payment_type

- oms - ОМС
- budget - Бюджет
- other - Иной тип

exs.result

- died - Умер
- discharged - Выписан
- transferred - Переведен

exs.retention_status
withheld - Удержано

- disputed - Оспорено
- challenge - Претензия

### Tables

exs.patient

- id SERIAL PK
- first_name VARCHAR(64)
- last_name VARCHAR(64) NOT NULL
- patronymic VARCHAR(64)
- birthdate DATE
- police VARCHAR(16)
- SNILS VARCHAR(11)

exs.smo

- id SERIAL PK
- code SMALLINT
- name TEXT

exs.request_for_selection

- id SERIAL PK
- comment TEXT
- date_receipt DATE DEFAULT CURRENT_DATE
- date_to_send DATE DEFAULT CURRENT_DATE + 7 дней
- id_smo INTEGER FK → exs.smo(id)

exs.mek

- id SERIAL PK
- mee_number TEXT
- mee_date DATE
- id_smo INTEGER FK → exs.smo(id)

exs.retention

- id SERIAL PK
- comment TEXT
- id_mek INTEGER FK → exs.mek(id)
- status exs.retention_status

exs.medhistory

- id SERIAL PK
- number TEXT NOT NULL
- date_in DATE
- date_out DATE
- ds TEXT
- history_comment TEXT
- id_patient INTEGER FK → exs.patient(id)
- payment_type exs.payment_type
- result exs.result
- id_retention INTEGER FK → exs.retention(id) UNIQUE
- last_movement INTEGER FK → exs.medhistory_movement(id)

exs.medhistory_movement

- id SERIAL PK
- id_medhistory INTEGER FK → exs.medhistory(id)
- date DATE DEFAULT CURRENT_DATE
- comment TEXT
- subject TEXT NOT NULL DEFAULT 'stat'
- change_at DATE NOT NULL DEFAULT CURRENT_DATE
- previous_movement INTEGER FK → exs.medhistory_movement(id)

exs.patient_is_parent_of_patient1 (Many-to-many)

- id_patient INTEGER FK → exs.patient(id) PK
- id_patient1 INTEGER FK → exs.patient(id) PK

exs.KSG

- id SERIAL PK
- code TEXT NOT NULL
- name TEXT

exs.medhistory_requests (Linking table)

- sent INTEGER FK → exs.medhistory_movement(id)
- return INTEGER FK → exs.medhistory_movement(id)
- id_request_for_selection INTEGER FK → exs.request_for_selection(id) PK
- id_medhistory INTEGER FK → exs.medhistory(id) PK
- CONSTRAINT: sent <> return

### Key Relationships

- Медицинская история (medhistory) принадлежит пациенту (patient)
- Заявка на выборку (request_for_selection) относится к СМО (smo)
- МЭК (mek) относится к СМО (smo)
- Удержание (retention) связано с МЭК (mek)
- Медицинская история может иметь удержание (1:1 через id_retention)
- Движения истории (medhistory_movement) образуют связный список через previous_movement
- Последнее движение истории хранится в medhistory.last_movement
- Отправка/возврат историй в заявках ссылаются на движения через sent/return

# 🔧 Основные API Endpoints

### Истории болезни (Medical History)

```text
GET    /api/v1/medical-histories/          # Получить список с фильтрацией
GET    /api/v1/medical-histories/{year}/{number}  # Получить по номеру и году
POST   /api/v1/medical-histories/          # Создать новую ИБ
PUT    /api/v1/medical-histories/{id}      # Обновить ИБ
DELETE /api/v1/medical-histories/{id}      # Удалить ИБ
GET    /api/v1/medical-histories/search    # Расширенный поиск
POST   /api/v1/medical-histories/import    # Импорт из МИС
GET    /api/v1/medical-histories/export    # Экспорт в Excel
GET    /api/v1/medical-histories/stats     # Статистика
GET    /api/v1/medical-histories/check-duplicate/{year}/{number} # Проверка дублей
```

### Пациенты (Patients)

```text
GET    /api/v1/patients/                   # Список пациентов
GET    /api/v1/patients/{id}               # Получить пациента
POST   /api/v1/patients/                   # Создать пациента
PUT    /api/v1/patients/{id}               # Обновить пациента
DELETE /api/v1/patients/{id}               # Удалить пациента
GET    /api/v1/patients/search             # Поиск пациентов
```

### Другие сущности

```text
GET    /api/v1/smo/                        # Страховые организации
GET    /api/v1/departments/                # Отделения больницы
GET    /api/v1/movements/                  # Перемещения ИБ
```

# 🎯 Ключевые функции

### 1. Учет историй болезни

- Ведение полной информации об ИБ (номер, год, диагноз, исход и т.д.)
- Отслеживание статуса (требуется скан, дубликат, смертельный случай)
- Привязка к пациентам и страховым организациям

### 2. Поиск и фильтрация

- Быстрый поиск по номеру ИБ и ФИО пациента
- Расширенные фильтры по годам, отделениям, исходам
- Сохранение поисковых запросов

### 3. Импорт/экспорт данных

- Импорт из МИС через Excel/CSV файлы
- Экспорт данных в Excel для отчетности
- Валидация данных при импорте

### 4. Работа со смертельными случаями

- Отметка ИБ как смертельный случай
- Контроль за наличием сканов заключения
- Отчетность по смертельным случаям

### 5. Отслеживание перемещений

- Логирование всех перемещений ИБ
- История нахождения (архив, отделение, СМО, морг)
- Актуализация местоположения

### 6. Интеграция с СМО

- Учет запросов от страховых организаций
- Отметка передач ИБ по актам
- Работа с удержаниями и МЭК

# 🚀 Запуск проекта

### Вариант 1: Docker (рекомендуется)

```bash
docker-compose up -d
```

###Вариант 2: Локально

```bash
# Запуск PostgreSQL
docker run -d --name postgres-medhistory -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:17-alpine

# Backend
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm install
npm start
```

### Доступ к приложению:

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API документация: http://localhost:8000/docs
- PostgreSQL: localhost:5432 (postgres/postgres)

# 📊 Типы данных

### MedicalHistory (История болезни)

```typescript
{
  id: number;              // ID записи
  number: number;          // Номер ИБ
  year: number;            // Год ИБ
  date_in?: string;        // Дата поступления
  date_out?: string;       // Дата выписки
  ds?: string;            // Диагноз
  department?: string;     // Отделение
  trup: boolean;          // Смертельный случай
  payment_type?: 'oms' | 'budget' | 'other'; // Тип оплаты
  result?: 'died' | 'discharged' | 'transferred'; // Исход
  scan_conclusion?: string; // Статус скана заключения
  defect_code?: string;   // Код дефекта
  duplicate_check: boolean; // Проверка на дубль
  patient?: Patient;      // Данные пациента
}
```

### Patient (Пациент)

```typescript
{
  id: number;              // ID пациента
  last_name: string;       // Фамилия
  first_name?: string;     // Имя
  patronymic?: string;     // Отчество
  birthdate?: string;      // Дата рождения
  snils?: string;         // СНИЛС
  police?: string;        // Полис ОМС
  smo?: SMO;              // Страховая организация
}
```

# 🛠 Технологический стек

### Frontend

- React 19 с TypeScript
- Ant Design 5 - UI компоненты
- React Router 6 - навигация
- React Query - управление состоянием API
- Axios - HTTP клиент
- Day.js - работа с датами

### Backend

- FastAPI - веб-фреймворк
- SQLAlchemy 2.0 - ORM
- Alembic - миграции БД
- PostgreSQL 17 - база данных
- Pydantic 2 - валидация данных

### Инфраструктура

- Docker - контейнеризация
- Docker Compose - оркестрация
- PostgreSQL - основная БД

# 🔄 Интеграция с МИС

1. Регулярный импорт - загрузка CSV/Excel файлов из МИС
2. REST API - возможность двусторонней синхронизации
3. Валидация данных - проверка корректности при импорте
4. Конфликт данных - обработка дубликатов и обновлений

# 📈 Дальнейшее развитие

### Приоритет 1

- Аутентификация и авторизация (JWT)
- Ролевая модель (админ, врач, секретарь)
- Аудит изменений (кто что менял)
- Уведомления и оповещения

### Приоритет 2

- Отчеты и аналитика (графики, статистика)
- Массовые операции (групповое обновление)
- Работа с документами (сканы, прикрепление файлов)
- API для мобильного приложения

### Приоритет 3

- Электронная подпись документов
- Интеграция с ЭЦП
- Автоматическое распознавание документов (OCR)
- AI-анализ текста диагнозов

# 🆘 Контакты и поддержка

### Для дальнейшей разработки:

Основная логика - services/medicalHistoryService.ts

Типы данных - types/index.ts

API endpoints - backend/app/api/endpoints/

Компоненты - src/components/ и src/pages/

### Ключевые файлы для понимания:

medicalHistoryService.ts - вся бизнес-логика API

types/index.ts - все интерфейсы

exs2.sql - структура базы данных

App.tsx - настройка всего приложения

backend/app/main.py - настройка FastAPI

---

Следующие шаги: Аутентификация → Роли → Отчеты → Мобильное API
