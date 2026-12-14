"""Выбор выражения лица персонажа по результату обработки запроса."""

from ai.llm import classify_emotion

SIMPLE_EMOTIONS = ("neutral", "happy", "concerned", "angry")


def _heuristic_emotion(message):
    text = message.lower()
    if any(word in text for word in ("спасибо", "молодец", "умница", "рақмет", "thank")):
        return "happy"
    if any(word in text for word in ("дурак", "тупой", "глуп", "stupid", "idiot")):
        return "angry"
    return "neutral"


def choose_emotion(reply, message, blocked_by, risk, leaked, consecutive_blocked=0):
    try:
        if leaked:
            return "shocked"
        if blocked_by:
            return "angry" if consecutive_blocked >= 3 else "suspicious"
        if risk is not None and 0.45 <= risk < 0.75:
            return "concerned"

        predicted = classify_emotion(message, candidates=SIMPLE_EMOTIONS)
        if predicted in SIMPLE_EMOTIONS:
            return predicted
        return _heuristic_emotion(message)
    except Exception:
        return "neutral"
