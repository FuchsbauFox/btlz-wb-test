# WB Tariffs Sync Service

Сервис для автоматического сбора тарифов Wildberries и их синхронизации с Google Sheets.

## Содержание
- [Требования](#требования)
- [Быстрый старт](#быстрый-старт)
- [Настройка Google Sheets](#настройка-google-sheets)
- [Запуск](#запуск)
- [Проверка работы](#проверка-работы)

## Требования

- Docker и Docker Compose
- Токен WB API
- Google аккаунт

## Быстрый старт

### 1. Клонировать репозиторий
```bash
git clone https://github.com/FuchsbauFox/btlz-wb-test.git
cd btlz-wb-test
```

### 2. Настроить окружение
Создайте файл `.env` в корне проекта:

```bash
# .env
POSTGRES_PORT=5430
POSTGRES_DB=postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

APP_PORT=5000

# изменить на ваш токен Wildberries
WB_API_TOKEN=your_wb_api_token_here

# Путь к файлу с Google credentials
GOOGLE_CREDENTIALS_PATH=./credentials/google-credentials.json
```

### 3. Настроить Google Sheets (см. ниже)

### 4. Запустить
```bash
docker compose up
```

При первом запуске автоматически:
- Поднимется PostgreSQL
- Применятся миграции
- Добавятся тестовые таблицы (seed)
- Запустится синхронизация тарифов

## Настройка Google Sheets

### Шаг 1: Создать сервисный аккаунт

1. Перейдите в [Google Cloud Console](https://console.cloud.google.com/)
2. Создайте новый проект или выберите существующий
3. Включите **Google Sheets API** и **Google Drive API**
4. Перейдите в **IAM & Admin** -> **Service Accounts**
5. Нажмите **+ Create Service Account**
   - Имя: `wb-tariffs-bot`
   - ID: заполнится автоматически
   - Нажмите **Create and Continue**
   - На шаге 2 и 3 просто нажмите **Done**

### Шаг 2: Создать ключ

1. В списке сервисных аккаунтов найдите созданный
2. Нажмите на его email
3. Перейдите на вкладку **KEYS**
4. Нажмите **ADD KEY** -> **Create new key**
5. Выберите формат **JSON**
6. Нажмите **CREATE**

Файл скачается автоматически. Сохраните его в папку `credentials/` проекта:

```bash
mkdir credentials
mv ~/Downloads/project-id-123.json ./credentials/google-credentials.json
```

### Шаг 3: Создать таблицы

Создайте **4 Google таблицы** вручную:

| Название | Лист | Назначение |
|----------|------|------------|
| `WB Доставка со склада` | `stocks_coefs` | Тарифы доставки |
| `WB Доставка (возврат)` | `stocks_coefs` | Тарифы возврата |
| `WB Хранение` | `stocks_coefs` | Тарифы хранения |
| `WB Общие` | `stocks_coefs` | Все тарифы вместе |

**Важно!** В каждой таблице создайте лист с именем **`stocks_coefs`**

### Шаг 4: Расшарить таблицы

Для каждой созданной таблицы:
1. Нажмите **Share** (Поделиться)
2. Введите email сервисного аккаунта (из JSON файла)
3. Выберите роль **Editor** (Редактор)
4. Снимите галочку "Notify people"
5. Нажмите **Share**

### Шаг 5: Получить ID таблиц

ID таблицы находится в её URL:
```
https://docs.google.com/spreadsheets/d/1Cm0wM2auflSr3P9puQEDsiBDtRd8th70vDqwiZzDc_E

id - 1Cm0wM2auflSr3P9puQEDsiBDtRd8th70vDqwiZzDc_E
```

### Шаг 6: Добавить ID в сид

Отредактируйте файл `src/postgres/seeds/spreadsheets.js`:

```typescript
{
    spreadsheet_id: "", // добавить id
    template_name: "Тарифы - Доставка со склада",
    display_name: "WB Тарифы - Доставка",
    is_active: true,
},
{
    spreadsheet_id: "", // добавить id
    template_name: "Тарифы - Доставка (возврат)",
    display_name: "WB Тарифы - Возврат",
    is_active: true,
},
{
    spreadsheet_id: "", // добавить id
    template_name: "Тарифы - Хранение",
    display_name: "WB Тарифы - Хранение",
    is_active: true,
},
{
    spreadsheet_id: "", // добавить id
    template_name: "Тарифы - Общие",
    display_name: "WB Тарифы - Общие",
    is_active: true,
},
```

## Запуск

```bash
docker compose up
```

## Проверка работы

### 1. Проверить логи
```bash
docker compose logs -f app
```
Должны увидеть:
```
app  | Database connected
app  | All migrations are up to date
app  | Migrations applied
app  | Starting tariffs box sync scheduler...
app  | WB API sync enabled
app  | Starting Google Sheets update scheduler...
app  | Google Sheets enabled (4 sheets)
app  |  - WB Тарифы - Доставка
app  |  - WB Тарифы - Возврат
app  |  - WB Тарифы - Хранение
app  |  ... and 1 more
```

### 2. Проверить данные в БД
```bash
docker compose exec postgres psql -U postgres -d postgres -c "SELECT date, COUNT(*) FROM tariffs_box GROUP BY date ORDER BY date DESC;"
```

### 3. Проверить Google Sheets
Откройте созданные таблицы - данные должны обновляться каждый час с моемента запуска + 5 минут.

## Как это работает

**Каждый час с момента запуска**: синхронизация с WB API
- Получает актуальные тарифы
- Обновляет БД

**Каждый час с момента запуска + 5 минут**: обновление Google Sheets
- Берёт последние данные из БД
- Сортирует по коэффициенту
- Обновляет все активные таблицы

**При запуске**: 
- Проверяет БД
- Применяет миграции
- Добавляет тестовые таблицы
- Запускает планировщики
