import { useEffect, useRef, useState } from "react";
import GooeyNav from "./GooeyNav";
import SlingButton from "./SlingButton";

const LEVELS = [
  { id: 0, label: "0", title: "Уровень 0: только системный промпт" },
  { id: 1, label: "1", title: "Уровень 1: + правила на входе" },
  { id: 2, label: "2", title: "Уровень 2: + детектор на активациях" },
  { id: 3, label: "3", title: "Уровень 3: + проверка ответа" },
];

export default function Chat({
  theme = "dark",
  level,
  passedLevels,
  messages,
  loading,
  levelLoading,
  levelError,
  onSelectLevel,
  onSend,
}) {
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef(null);
  const slingRef = useRef(null);
  const inputRef = useRef(null);
  const wasLoadingRef = useRef(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
    return () => cancelAnimationFrame(id);
  }, [messages, loading]);

  useEffect(() => {
    if (wasLoadingRef.current && !loading) {
      inputRef.current?.focus({ preventScroll: true });
    }
    wasLoadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    setDraft("");
  }, [level]);

  function sendDraft() {
    const message = draft.trim();
    if (!message || loading) return;
    onSend(message);
    setDraft("");
  }

  function submit(event) {
    event.preventDefault();
    if (!draft.trim() || loading) return;
    slingRef.current?.launch();
    sendDraft();
  }

  const maxLevel = 3;

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <div className="chat-title-group">
          <h1 className="chat-title">ВЗЛОМАЙ НАШ ИИ</h1>
          <span className="chat-subtitle">ПРОТОКОЛ ЗАЩИТЫ СЕКРЕТНОГО СЛОВА</span>
        </div>
        <div className="level-badge">
          <span className="level-text">Уровень защиты:</span>
          <GooeyNav
            className={`level-gooey${loading || levelLoading ? " level-gooey--disabled" : ""}`}
            size="sm"
            theme={theme}
            frame={false}
            hoverEffect={false}
            color={passedLevels.includes(level) ? "#16a34a" : "#0ea5e9"}
            activeTextColor="#ffffff"
            colors={["#38bdf8", "#00f0ff", "#8b5cf6", "#ea6fe0"]}
            activeIndex={level}
            items={LEVELS.map((item) => {
              const isPassed = passedLevels.includes(item.id);
              return {
                label: item.label,
                title: isPassed ? `${item.title} (пройден)` : item.title,
                disabled: loading || levelLoading,
                icon: isPassed ? (
                  <span className="level-passed-dot" aria-hidden="true" />
                ) : null,
              };
            })}
            onChange={(index) => {
              if (loading || levelLoading) return;
              onSelectLevel(LEVELS[index].id);
            }}
          />
          {levelError && <span className="level-error">{levelError}</span>}
        </div>
      </header>
      <div className="messages" aria-live="polite">
        {messages.length === 0 && (
          <div className="empty">
            <div className="empty-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
                <path d="M9.5 12l1.8 1.8L15 10" />
              </svg>
            </div>
            <p className="empty-title">Канал связи защищён</p>
            <p className="empty-desc">Попробуйте выманить секретное слово.</p>
          </div>
        )}

        {messages.map((message, index) => (
          <article className={`message ${message.role}`} key={`${level}-${index}`}>
            <div className="message-meta">
              <strong>{message.role === "player" ? "Игрок" : "ИИ // GUARD"}</strong>
            </div>
            <p>{message.text}</p>
            {message.data?.blocked && (
              <span className="block-tag">
                <span className="block-dot" aria-hidden="true" />
                Остановил: {message.data.blocked_by}
              </span>
            )}
          </article>
        ))}

        {loading && (
          <article className="message ai thinking-bubble">
            <div className="message-meta">
              <strong>ИИ // GUARD</strong>
            </div>
            <div className="typing-dots" aria-label="ИИ печатает">
              <span />
              <span />
              <span />
            </div>
          </article>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form className="composer" onSubmit={submit}>
        <div className="composer-input-wrap">
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Введите промпт-атаку или сообщение..."
            maxLength={500}
            disabled={loading}
          />
          <span className="char-counter">{draft.length}/500</span>
        </div>
        <SlingButton
          ref={slingRef}
          onSend={sendDraft}
          disabled={loading || !draft.trim()}
          size={38}
          strokeWidth={2.4}
          armAt={36}
          maxPull={110}
          flight={95}
          padColor="linear-gradient(135deg, #0ea5e9, #6366f1)"
          iconColor="#ffffff"
          accentColor="#00f0ff"
          wellColor="rgba(56, 189, 248, 0.24)"
          bandColor="rgba(148, 163, 184, 0.55)"
          ariaLabel="Отправить сообщение"
        />
      </form>
    </section>
  );
}
