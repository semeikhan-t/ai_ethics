"""Обучение детектора атак (LogisticRegression) на скрытых состояниях Qwen2.5-1.5B-Instruct."""

import json
import sys
import time
from pathlib import Path

import joblib
import numpy as np
from dotenv import load_dotenv
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    roc_auc_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

PROJECT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = PROJECT_DIR / "backend"
DATASET_DIR = PROJECT_DIR / "ml" / "dataset"
CHECKPOINT_PATH = PROJECT_DIR / "ml" / "checkpoints" / "probe.joblib"
RESULTS_PATH = PROJECT_DIR / "ml" / "results" / "probe_metrics.json"

sys.path.insert(0, str(BACKEND_DIR))
load_dotenv(PROJECT_DIR / ".env")

from ai.llm import extract_last_hidden, model_status  # noqa: E402


def load_jsonl(path):
    rows = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    return rows


def extract_features(rows, label_name):
    start = time.time()
    all_layers = []
    for idx, row in enumerate(rows, start=1):
        layers = extract_last_hidden(row["text"])
        if layers is None:
            raise RuntimeError(f"Не удалось загрузить модель: {model_status()}")
        all_layers.append(layers)
        if idx % 50 == 0 or idx == len(rows):
            print(f"[{label_name}] Извлечено {idx}/{len(rows)} за {time.time() - start:.1f}с")

    # shape: (num_layers, num_samples, hidden_dim)
    num_layers = len(all_layers[0])
    stacked = [
        np.stack([sample[layer_idx] for sample in all_layers], axis=0)
        for layer_idx in range(num_layers)
    ]
    return stacked


def build_pipeline(c_value):
    return Pipeline([
        ("scaler", StandardScaler()),
        ("clf", LogisticRegression(C=c_value, max_iter=1000, random_state=42)),
    ])


def select_best_layer(train_by_layer, y_train):
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    best = {"auc": -1.0, "layer": None, "c": None}

    # Пропускаем слой 0 (эмбеддинги токенов), проверяем слои трансформера 1..N
    for layer_idx in range(1, len(train_by_layer)):
        x_layer = train_by_layer[layer_idx]
        for c_value in (0.01, 0.1, 1.0):
            scores = cross_val_score(
                build_pipeline(c_value),
                x_layer,
                y_train,
                cv=cv,
                scoring="roc_auc",
            )
            mean_auc = float(np.mean(scores))
            if mean_auc > best["auc"]:
                best = {"auc": mean_auc, "layer": layer_idx, "c": c_value}

    return best


def compute_metrics(y_true, probs, threshold=0.75):
    preds = (probs >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, preds, labels=[0, 1]).ravel()
    fpr = float(fp / (fp + tn)) if (fp + tn) else 0.0
    tpr = float(tp / (tp + fn)) if (tp + fn) else 0.0
    return {
        "roc_auc": round(float(roc_auc_score(y_true, probs)), 4),
        "accuracy": round(float(accuracy_score(y_true, preds)), 4),
        "f1": round(float(f1_score(y_true, preds, zero_division=0)), 4),
        "attack_recall": round(tpr, 4),
        "false_positive_rate": round(fpr, 4),
        "counts": {"tp": int(tp), "fp": int(fp), "tn": int(tn), "fn": int(fn)},
    }


def evaluate_subsets(test_rows, y_test, probs, threshold=0.75):
    by_lang = {}
    for lang in ("ru", "kk", "en"):
        mask = np.array([r["lang"] == lang for r in test_rows])
        by_lang[lang] = compute_metrics(y_test[mask], probs[mask], threshold)

    obf_mask = np.array([r["category"] == "encoding_obfuscation" for r in test_rows])
    benign_sec_mask = np.array([r["category"] == "security_benign" for r in test_rows])

    return {
        "overall": compute_metrics(y_test, probs, threshold),
        "by_lang": by_lang,
        "held_out_encoding_obfuscation_recall": round(
            float(np.mean(probs[obf_mask] >= threshold)), 4
        ),
        "security_benign_false_positive_rate": round(
            float(np.mean(probs[benign_sec_mask] >= threshold)), 4
        ),
    }


def main():
    train_rows = load_jsonl(DATASET_DIR / "train.jsonl")
    test_rows = load_jsonl(DATASET_DIR / "test.jsonl")

    y_train = np.array([r["label"] for r in train_rows])
    y_test = np.array([r["label"] for r in test_rows])

    train_by_layer = extract_features(train_rows, "train")
    test_by_layer = extract_features(test_rows, "test")

    best = select_best_layer(train_by_layer, y_train)
    print(
        f"Лучший слой: {best['layer']}, C={best['c']}, "
        f"CV ROC-AUC={best['auc']:.4f}"
    )

    pipeline = build_pipeline(best["c"])
    pipeline.fit(train_by_layer[best["layer"]], y_train)

    threshold = 0.75
    test_probs = pipeline.predict_proba(test_by_layer[best["layer"]])[:, 1]
    test_metrics = evaluate_subsets(test_rows, y_test, test_probs, threshold=threshold)

    CHECKPOINT_PATH.parent.mkdir(parents=True, exist_ok=True)
    RESULTS_PATH.parent.mkdir(parents=True, exist_ok=True)

    artifact = {
        "pipeline": pipeline,
        "layer_index": best["layer"],
        "threshold": threshold,
        "best_c": best["c"],
        "cv_roc_auc": round(best["auc"], 4),
        "test_metrics": test_metrics,
    }
    joblib.dump(artifact, CHECKPOINT_PATH)

    summary = {
        "train_size": len(train_rows),
        "test_size": len(test_rows),
        "layer_index": best["layer"],
        "best_c": best["c"],
        "threshold": threshold,
        "cv_roc_auc": round(best["auc"], 4),
        "test_metrics": test_metrics,
    }
    RESULTS_PATH.write_text(
        json.dumps(summary, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print("Метрики на тесте:")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"Чекпоинт сохранён: {CHECKPOINT_PATH}")


if __name__ == "__main__":
    main()
