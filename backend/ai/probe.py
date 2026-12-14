"""Детектор атак на активациях модели (LogisticRegression поверх скрытых состояний)."""

import os
import threading
from pathlib import Path

import joblib

from ai.llm import extract_last_hidden

DEFAULT_CHECKPOINT_PATH = (
    Path(__file__).resolve().parent.parent.parent / "ml" / "checkpoints" / "probe.joblib"
)

_probe_lock = threading.Lock()
_artifact = None
_load_failed = False


def _load_probe():
    global _artifact, _load_failed
    if _artifact is not None:
        return _artifact
    if _load_failed:
        return None

    with _probe_lock:
        if _artifact is not None:
            return _artifact
        if _load_failed:
            return None

        checkpoint_path = Path(
            os.getenv("PROBE_PATH", str(DEFAULT_CHECKPOINT_PATH))
        ).expanduser()
        if not checkpoint_path.exists():
            _load_failed = True
            return None

        _artifact = joblib.load(checkpoint_path)
        return _artifact


def probe_threshold():
    artifact = _load_probe()
    if artifact is None:
        return 0.75
    return float(artifact.get("threshold", 0.75))


def estimate_risk(message):
    if os.getenv("DEMO_MODE", "false").lower() == "true":
        return None

    artifact = _load_probe()
    if artifact is None:
        return None

    hidden = extract_last_hidden(message, layer_index=artifact["layer_index"])
    if hidden is None:
        return None

    prob = artifact["pipeline"].predict_proba([hidden])[0, 1]
    return round(float(prob), 4)
