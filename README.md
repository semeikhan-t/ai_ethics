# Взломай наш ИИ

Локальная демонстрация защиты LLM от попыток выманить секретное слово.

## Стек

- React + Vite + обычный CSS
- Django с SQLite
- Qwen2.5-1.5B-Instruct через Transformers/PyTorch
- scikit-learn для детектора
- waitress + whitenoise для локального запуска

## Структура

```text
backend/  Django-приложение и API
frontend/ React-интерфейс
ml/       датасет, обучение детектора и оценка
```

## Быстрый старт

```bash
cp .env.example .env
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Во втором терминале:

```bash
cd frontend
npm install
npm run dev
```

Продакшен-сборка интерфейса:

```bash
cd frontend
npm run build
```

Собранные файлы Django может отдавать из `backend/staticfiles/`.
