# Raven Learning AI 🐦‍⬛

Проект "Raven Learning AI" - это образовательная платформа, использующая искусственный интеллект для построения индивидуальных траекторий обучения. Платформа анализирует ваши текущие навыки, цель и доступное время, чтобы создать персонализированный план из нескольких этапов (milestones) с тестами и заданиями.

## Технологии
- **Backend:** Python, FastAPI, Motor (Async MongoDB), Groq API (Llama 3 70B)
- **Frontend:** React, Vite, TailwindCSS, shadcn-подобный дизайн
- **База данных:** MongoDB

## Требования
- Python 3.9+
- Node.js 18+
- Ключ API Groq (опционально, есть mock-режим)

## Установка и запуск

### 1. Клонирование и настройка базы
База данных MongoDB уже настроена в `backend/db.py` (предоставленный connection string).

### 2. Запуск Backend
Откройте терминал и перейдите в папку `backend`:
```bash
cd backend
python -m venv venv
# Активация окружения:
# Для Windows:
venv\Scripts\activate
# Для Mac/Linux:
# source venv/bin/activate

pip install -r requirements.txt
```

Создайте файл `.env` в папке `backend` и добавьте свой ключ Groq (необязательно):
```env
GROQ_API_KEY=your_api_key_here
```

Запустите сервер FastAPI:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
Сервер будет доступен по адресу `http://localhost:8000`.

### 3. Запуск Frontend
Откройте новый терминал и перейдите в папку `frontend`:
```bash
cd frontend
npm install
npm run dev
```
Откройте браузер по адресу, указанному Vite (обычно `http://localhost:5173`).

## Использование
1. На главном экране нажмите "Создать новый путь".
2. Введите ваш запрос (например: "Я хочу изучить Python за 2 месяца, у меня нулевой уровень").
3. Пройдите тесты на адаптивность (DSST) и настойчивость.
4. ИИ сгенерирует для вас путь обучения в стиле Duolingo.
5. Нажимайте на кружки этапов, изучайте материалы и проходите тесты, чтобы открывать следующие этапы!
