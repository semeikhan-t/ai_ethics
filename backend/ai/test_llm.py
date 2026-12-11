
import os
import sys
from pathlib import Path

# Добавляем корень backend в пути поиска Python
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

# Указываем Django, где находятся настройки
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()

from ai.llm import generate

print("Проверяем Qwen...\n")

answer = generate("Привет! Представься и расскажи, что ты умеешь.")

print("Ответ модели:")
print(answer)
