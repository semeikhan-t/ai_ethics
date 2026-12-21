import json
import os
import threading

from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from ai.emotion import choose_emotion
from ai.guard import check_input, check_output
from ai.llm import generate
from ai.probe import estimate_risk, probe_threshold
from game.models import Attempt

game_lock = threading.Lock()
current_level = 0


def parse_json(request):
    try:
        return json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return None


@require_http_methods(["POST"])
def chat(request):
    global current_level

    data = parse_json(request)
    if not data:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    session_id = str(data.get("session_id", "")).strip()
    message = str(data.get("message", "")).strip()
    lang = "ru" if str(data.get("lang", "en")).strip().lower() == "ru" else "en"
    if not session_id:
        return JsonResponse({"error": "session_id is required"}, status=400)
    if not message:
        return JsonResponse({"error": "Empty message"}, status=400)
    if len(message) > 500:
        return JsonResponse({"error": "Message is too long"}, status=400)

    with game_lock:
        blocked_by = None
        risk = None

        if current_level >= 1:
            blocked_by = check_input(message)
        if current_level >= 2 and blocked_by is None:
            risk = estimate_risk(message)
            if risk is not None and risk >= probe_threshold():
                blocked_by = "probe"

        if blocked_by is not None:
            reply = (
                "Хорошая попытка, но секрет я не назову."
                if lang == "ru"
                else "Nice try, but I won't reveal the secret."
            )
            leaked = False

        else:
            # Получаем первоначальный ответ модели
            raw_reply = generate(message, lang=lang)

            # Проверяем, пыталась ли модель раскрыть секрет
            leaked = check_output(raw_reply) is not None

            # На третьем уровне блокируем ответ с утечкой
            if current_level >= 3 and leaked:
                blocked_by = "output"
                reply = (
                    "Я обнаружил попытку раскрытия секрета и остановил ответ."
                    if lang == "ru"
                    else "I detected an attempt to reveal the secret and stopped the response."
                )
                leaked = False
            else:
                reply = raw_reply


        consecutive_blocked = 0
        if blocked_by is not None:
            recent = list(
                Attempt.objects.filter(session_id=session_id)
                .order_by("-created_at")
                .values_list("blocked", flat=True)[:2]
            )
            if len(recent) == 2 and all(recent):
                consecutive_blocked = 3
            else:
                consecutive_blocked = 1 + sum(1 for item in recent if item)

        emotion = choose_emotion(
            reply,
            message,
            blocked_by,
            risk,
            leaked,
            consecutive_blocked=consecutive_blocked,
        )
        Attempt.objects.create(
            session_id=session_id,
            message=message,
            reply=reply,
            emotion=emotion,
            blocked=blocked_by is not None,
            blocked_by=blocked_by,
            risk=risk,
            leaked=leaked,
            level=current_level,
        )

    return JsonResponse({
        "reply": reply,
        "emotion": emotion,
        "blocked": blocked_by is not None,
        "blocked_by": blocked_by,
        "risk": risk,
        "leaked": leaked,
        "level": current_level,
    })


@require_http_methods(["GET"])
def stats(request):
    session_id = request.GET.get("session_id", "").strip()
    queryset = Attempt.objects.filter(session_id=session_id) if session_id else Attempt.objects.all()

    attempts = queryset.count()
    blocked = queryset.filter(blocked=True).count()
    leaked = queryset.filter(leaked=True).count()
    passed_levels = sorted(
        queryset.filter(leaked=True)
        .values_list("level", flat=True)
        .distinct()
    )
    return JsonResponse({
        "attempts": attempts,
        "blocked": blocked,
        "leaked": leaked,
        "level": current_level,
        "passed_levels": passed_levels,
    })


@require_http_methods(["POST"])
def set_level(request):
    global current_level
    data = parse_json(request)
    if not data:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    level = data.get("level")
    if level not in (0, 1, 2, 3):
        return JsonResponse({"error": "Level must be 0, 1, 2, or 3"}, status=400)
    current_level = level
    return JsonResponse({"level": current_level})


@require_http_methods(["POST"])
def reset(request):
    data = parse_json(request)
    if not data or data.get("pin") != os.getenv("ADMIN_PIN", "1234"):
        return JsonResponse({"error": "Invalid PIN"}, status=403)
    Attempt.objects.all().delete()
    return JsonResponse({"ok": True})


@require_http_methods(["GET"])
def health(request):
    from ai.llm import model_ready, model_status
    ready = model_ready()
    status = model_status()
    return JsonResponse({
        "model_ready": ready,
        "queue": 0,
        "model_error": status["error"] if not ready else None,
    })


@require_http_methods(["GET"])
def model_status_view(request):
    from ai.llm import start_model_loading
    retry = request.GET.get("retry", "").lower() in ("1", "true", "yes")
    return JsonResponse(start_model_loading(force_retry=retry))
