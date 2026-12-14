import { useEffect, useRef, useState } from "react";

const STAGES = [
  { key: "importing", label: "ДВИЖОК" },
  { key: "tokenizer", label: "ТОКЕНИЗАТОР" },
  { key: "weights", label: "ВЕСА" },
  { key: "eval", label: "КАЛИБРОВКА" },
];

const STAGE_ORDER = {
  idle: 0,
  importing: 1,
  tokenizer: 2,
  weights: 3,
  eval: 4,
  ready: 5,
  demo: 5,
};

export default function LoadingScreen({ apiUrl, onReady }) {
  const [status, setStatus] = useState({
    ready: false,
    stage: "idle",
    progress: 4,
    message: "Подключение к нейросетевому модулю...",
    error: null,
  });
  const [displayProgress, setDisplayProgress] = useState(4);
  const [leaving, setLeaving] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const completedRef = useRef(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    let cancelled = false;
    let pollTimer = null;
    let leaveTimer = null;

    async function poll(isRetry = false) {
      if (cancelled || completedRef.current) return;
      try {
        const suffix = isRetry ? "?retry=1" : "";
        const response = await fetch(`${apiUrl}/model-status${suffix}`, {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        if (cancelled) return;

        setStatus(data);

        if (data.ready) {
          completedRef.current = true;
          setDisplayProgress(100);
          leaveTimer = setTimeout(() => {
            if (cancelled) return;
            setLeaving(true);
            setTimeout(() => {
              if (!cancelled) onReadyRef.current();
            }, 380);
          }, 420);
          return;
        }

        if (data.stage === "error") {
          return;
        }
      } catch {
        if (!cancelled) {
          setStatus((prev) => ({
            ...prev,
            message: "Ожидание ответа сервера...",
          }));
        }
      }

      if (!cancelled && !completedRef.current) {
        pollTimer = setTimeout(() => poll(false), 650);
      }
    }

    poll(retryToken > 0);

    return () => {
      cancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
      if (leaveTimer) clearTimeout(leaveTimer);
    };
  }, [apiUrl, retryToken]);

  useEffect(() => {
    if (status.stage === "error") return;

    const interval = setInterval(() => {
      setDisplayProgress((current) => {
        if (status.ready) return 100;
        const target =
          status.stage === "weights"
            ? Math.max(status.progress || 60, Math.min(86, current + 0.35))
            : status.progress || 8;

        if (current >= target) return current;
        const step = Math.max(0.4, (target - current) * 0.22);
        return Math.min(target, current + step);
      });
    }, 120);

    return () => clearInterval(interval);
  }, [status.progress, status.ready, status.stage]);

  const activeOrder = STAGE_ORDER[status.stage] ?? 0;
  const isError = status.stage === "error";
  const percent = Math.round(displayProgress);

  function handleRetry() {
    completedRef.current = false;
    setDisplayProgress(6);
    setStatus({
      ready: false,
      stage: "importing",
      progress: 8,
      message: "Повторный запуск загрузки весов...",
      error: null,
    });
    setRetryToken((n) => n + 1);
  }

  return (
    <section
      className={`loading-screen ${leaving ? "loading-screen--leaving" : ""}`}
      aria-label="Загрузка весов модели"
      aria-live="polite"
    >
      <div className="loading-card">
        <div className="loading-hud-row">
          <span className="hud-tag">NEURAL GUARD // WEIGHTS LOADER</span>
          <span className={`hud-status ${isError ? "error" : status.ready ? "online" : "busy"}`}>
            <span className="hud-status-dot" />
            {isError ? "ERROR" : status.ready ? "READY" : "LOADING"}
          </span>
        </div>

        <div className="neural-loader" aria-hidden="true">
          <div className="neural-ring neural-ring-outer" />
          <div className="neural-ring neural-ring-mid" />
          <div className="neural-ring neural-ring-inner" />
          <div className="neural-core">
            <span className="neural-core-percent">{percent}%</span>
          </div>
        </div>

        <div className="loading-title-block">
          <h1 className="loading-title">ВЗЛОМАЙ ИИ</h1>
          <p className="loading-subtitle">
            ИНИЦИАЛИЗАЦИЯ ЛОКАЛЬНОЙ LLM И ЗАГРУЗКА ВЕСОВ
          </p>
        </div>

        <div className="loading-stages" role="list">
          {STAGES.map((item, idx) => {
            const stepNum = idx + 1;
            const done = activeOrder > stepNum || status.ready;
            const active = activeOrder === stepNum && !status.ready && !isError;
            return (
              <div
                key={item.key}
                role="listitem"
                className={`loading-stage-pill ${done ? "is-done" : ""} ${active ? "is-active" : ""}`}
              >
                <span className="loading-stage-dot" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>

        <div className="loading-progress-wrap">
          <div className="loading-bar-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={`loading-bar-fill ${isError ? "is-error" : ""}`}
              style={{ width: `${percent}%` }}
            >
              <span className="loading-bar-sheen" />
            </div>
          </div>
          <div className="loading-meta-row">
            <span className={`loading-status-text ${isError ? "is-error" : ""}`}>
              {status.message}
            </span>
            <span className="loading-percent-mono">{percent}%</span>
          </div>
        </div>

        {isError && (
          <div className="loading-error-box">
            {status.error && <p className="loading-error-detail">{status.error}</p>}
            <div className="loading-error-actions">
              <button type="button" className="loading-btn loading-btn-primary" onClick={handleRetry}>
                ПОВТОРИТЬ
              </button>
              <button type="button" className="loading-btn loading-btn-ghost" onClick={onReady}>
                ПРОДОЛЖИТЬ
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
