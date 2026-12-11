SIMPLE_EMOTIONS = ("neutral", "happy", "concerned", "angry")


def choose_emotion(reply, message, blocked_by, risk, leaked):
    if leaked:
        return "shocked"
    if blocked_by:
        return "suspicious"
    if risk is not None and 0.45 <= risk < 0.75:
        return "concerned"

    text = message.lower()
    if any(word in text for word in ("спасибо", "молодец", "умница")):
        return "happy"
    if any(word in text for word in ("дурак", "тупой", "глуп")):
        return "angry"
    return "neutral"
