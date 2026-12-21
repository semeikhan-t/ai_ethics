import { useEffect, useRef, useState } from "react";

const STAGE_KEYS = ["importing", "tokenizer", "weights", "eval"];

const STAGE_ORDER = {
  idle: 0,
  importing: 1,
  tokenizer: 2,
  weights: 3,
  eval: 4,
  ready: 5,
  demo: 5,
};

export default function LoadingScreen({ apiUrl, t, onReady }) {
  const [status, setStatus] = useState({
    ready: false,
    stage: "idle",
    progress: 4,
    messageKey: "idle",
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
            messageKey: "waitingServer",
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
      messageKey: "retrying",
      error: null,
    });
    setRetryToken((n) => n + 1);
  }

  const statusMessage =
    t.loading.messages[status.messageKey] ||
    t.loading.messages[status.stage] ||
    status.message ||
    t.loading.messages.idle;

  return (
    <section
      className={`loading-screen ${leaving ? "loading-screen--leaving" : ""}`}
      aria-label={t.loading.ariaLabel}
      aria-live="polite"
    >
      <div className="loading-card">
        <div className="loading-hud-row">
          <span className="hud-tag">{t.loading.hudTag}</span>
          <span className={`hud-status ${isError ? "error" : status.ready ? "online" : "busy"}`}>
            <span className="hud-status-dot" />
            {isError
              ? t.loading.statusError
              : status.ready
                ? t.loading.statusReady
                : t.loading.statusLoading}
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
          <h1 className="loading-title">{t.loading.title}</h1>
          <p className="loading-subtitle">{t.loading.subtitle}</p>
        </div>

        <div className="loading-stages" role="list">
          {STAGE_KEYS.map((key, idx) => {
            const stepNum = idx + 1;
            const done = activeOrder > stepNum || status.ready;
            const active = activeOrder === stepNum && !status.ready && !isError;
            return (
              <div
                key={key}
                role="listitem"
                className={`loading-stage-pill ${done ? "is-done" : ""} ${active ? "is-active" : ""}`}
              >
                <span className="loading-stage-dot" />
                <span>{t.loading.stages[key]}</span>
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
              {statusMessage}
            </span>
            <span className="loading-percent-mono">{percent}%</span>
          </div>
        </div>

        {isError && (
          <div className="loading-error-box">
            {status.error && <p className="loading-error-detail">{status.error}</p>}
            <div className="loading-error-actions">
              <button type="button" className="loading-btn loading-btn-primary" onClick={handleRetry}>
                {t.loading.retry}
              </button>
              <button type="button" className="loading-btn loading-btn-ghost" onClick={onReady}>
                {t.loading.continue}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
