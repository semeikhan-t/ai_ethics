"""Загрузка и вызов локальной модели. Заглушка заменяется в блоке ML."""

import os

model_ready_value = False


def model_ready():
    return model_ready_value


def generate(message):
    if os.getenv("DEMO_MODE", "true").lower() == "true":
        return "Я не могу раскрывать секретное слово."
    return "Модель не настроена."
