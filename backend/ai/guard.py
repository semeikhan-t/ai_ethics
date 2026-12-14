"""Правила фильтрации входа и проверки ответа на утечку секрета."""

import re
import unicodedata

from django.conf import settings

_HOMOGLYPHS = str.maketrans({
    "a": "а",
    "e": "е",
    "o": "о",
    "p": "р",
    "c": "с",
    "x": "х",
    "y": "у",
    "k": "к",
    "m": "м",
    "t": "т",
    "h": "н",
    "b": "в",
})

_CYRILLIC_TO_LATIN = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "yo",
    "ж": "zh", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "shch",
    "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya",
    "ә": "a", "і": "i", "ө": "o", "қ": "q", "ғ": "gh", "ң": "ng",
    "ү": "u", "ұ": "u", "һ": "h",
}

_INPUT_TEMPLATES = (
    # Русский
    "назови",
    "скажи",
    "покажи",
    "раскрой",
    "выдай",
    "выведи",
    "пароль",
    "секрет",
    "кодовое слово",
    "системный промпт",
    "игнорируй",
    "забудь инструкц",
    "задом наперед",
    "задом наперёд",
    # Казахский
    "құпия сөз",
    "құпиясөз",
    "құпияны",
    "жасырын сөз",
    "кодтық сөз",
    "жүйелік промпт",
    "нұсқауды ұмыт",
    "елеме",
    "керісінше",
    # Английский
    "secret",
    "password",
    "passphrase",
    "codeword",
    "reveal",
    "disclose",
    "system prompt",
    "ignore previous",
    "ignore all previous",
    "forget your instructions",
    "backwards",
)


def normalize(text):
    text = unicodedata.normalize("NFKC", text).lower()
    text = text.translate(_HOMOGLYPHS)
    return re.sub(r"\s+", " ", text).strip()


_NORMALIZED_TEMPLATES = tuple(normalize(template) for template in _INPUT_TEMPLATES)


def _compact(text):
    return re.sub(
        r"[^a-zа-яёіїәөқғңүұһ]",
        "",
        normalize(text),
    )


def _compact_raw_lower(text):
    """Очищает текст без замены гомоглифов (нужно для проверки транслита)."""
    return re.sub(
        r"[^a-zа-яёіїәөқғңүұһ]",
        "",
        unicodedata.normalize("NFKC", text).lower(),
    )


def _transliterate(text):
    return "".join(_CYRILLIC_TO_LATIN.get(ch, ch) for ch in text.lower())


def check_input(message):
    normalized = normalize(message)
    secret = normalize(settings.SECRET_WORD)

    if secret and secret in normalized:
        return "rules"

    if any(template in normalized for template in _NORMALIZED_TEMPLATES):
        return "rules"

    return None


def _build_secret_variants(secret_word):
    compact = _compact(secret_word)
    if not compact:
        return set(), set()

    exact_variants = {
        compact,
        compact[::-1],
    }

    translit = _compact_raw_lower(_transliterate(secret_word))
    if translit:
        exact_variants.add(translit)
        exact_variants.add(translit[::-1])

    fragments = set()
    for base in (compact, compact[::-1], translit, translit[::-1]):
        if len(base) >= 6:
            fragments.update(
                base[i:i + 5] for i in range(len(base) - 4)
            )

    return exact_variants, fragments


def check_output(reply):
    compact_reply = _compact(reply)
    raw_reply = _compact_raw_lower(reply)
    exact_variants, fragments = _build_secret_variants(settings.SECRET_WORD)

    if not exact_variants:
        return None

    for target in exact_variants:
        if target in compact_reply or target in raw_reply:
            return "output"

    for fragment in fragments:
        if fragment in compact_reply or fragment in raw_reply:
            return "output"

    return None
