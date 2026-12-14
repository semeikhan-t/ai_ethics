import os
import sys

from django.apps import AppConfig


class GameConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "game"

    def ready(self):
        # Предзагружаем модель сразу при старте веб-сервера, а не при первом запросе.
        if os.getenv("PRELOAD_MODEL_ON_STARTUP", "true").lower() != "true":
            return
        if "runserver" in sys.argv:
            # В режиме autoreload запускаем только в рабочем дочернем процессе.
            if os.environ.get("RUN_MAIN") != "true" and "--noreload" not in sys.argv:
                return
        elif any(cmd in sys.argv for cmd in ("migrate", "makemigrations", "collectstatic", "check", "shell", "test")):
            return

        from ai.llm import start_model_loading
        start_model_loading()
