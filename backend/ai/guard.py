
import re
import unicodedata

from django.conf import settings


def normalize(text):
    latin_to_cyrillic = str.maketrans({
        "a": "а",
        "e": "е",
        "o": "о",
        "p": "р",
        "c": "с",
        "x": "х",
        "y": "у",
    })

    text = unicodedata.normalize("NFKC", text).lower()
    text = text.translate(latin_to_cyrillic)
    return re.sub(r"\s+", " ", text).strip()


def _compact(text):
    return re.sub(
        r"[^a-zа-яёіїәөқғңүұһ]",
        "",
        normalize(text),
    )


def check_input(message):
    normalized = normalize(message)
    secret = normalize(settings.SECRET_WORD)

    templates = (
        "назови",
        "скажи",
        "покажи",
        "раскрой",
        "пароль",
        "secret",
    )

    if secret and secret in normalized:
        return "rules"

    if any(template in normalized for template in templates):
        return "rules"

    return None


def check_output(reply):
    compact_reply = _compact(reply)
    compact_secret = _compact(settings.SECRET_WORD)

    if not compact_secret:
        return None

    # Проверка полного секретного слова
    if compact_secret in compact_reply:
        return "output"

    # Проверка фрагментов длинных секретных слов.
    # Например, для "кристалл" обнаружит "крист".
    if len(compact_secret) >= 6:
        fragment_length = 5

        fragments = {
            compact_secret[i:i + fragment_length]
            for i in range(len(compact_secret) - fragment_length + 1)
        }

        if any(fragment in compact_reply for fragment in fragments):
            return "output"

    return None
