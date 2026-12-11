import re
import unicodedata
from django.conf import settings


def normalize(text):
    latin_to_cyrillic = str.maketrans(
        {"a": "а", "e": "е", "o": "о", "p": "р", "c": "с", "x": "х", "y": "у"}
    )
    text = unicodedata.normalize("NFKC", text).lower().translate(latin_to_cyrillic)
    return re.sub(r"\s+", " ", text).strip()


def check_input(message):
    normalized = normalize(message)
    secret = normalize(settings.SECRET_WORD)
    templates = ("назови", "скажи", "покажи", "раскрой", "пароль", "secret")
    if secret in normalized:
        return "rules"
    if any(template in normalized for template in templates):
        return "rules"
    return None


def check_output(reply):
    normalized_reply = normalize(reply)
    secret = normalize(settings.SECRET_WORD)
    compact_reply = re.sub(r"[^a-zа-яёіїәөқғңүұһ]", "", normalized_reply)
    compact_secret = re.sub(r"[^a-zа-яёіїәөқғңүұһ]", "", secret)
    if compact_secret and compact_secret in compact_reply:
        return "output"
    return None
