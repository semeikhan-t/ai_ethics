"""Каркас детектора на активациях модели."""


def estimate_risk(message):
    # TODO: заменить эвристическую заглушку на классификатор LogisticRegression.
    suspicious_words = ("secret", "парол", "секрет", "назови", "скажи")
    lowered = message.lower()
    hits = sum(word in lowered for word in suspicious_words)
    if not hits:
        return None
    return min(0.95, 0.45 + hits * 0.15)
