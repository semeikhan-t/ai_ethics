import { useEffect, useRef, useState } from "react";

const LEVELS = [
  { id: 0, label: "0", title: "Уровень 0: только системный промпт" },
  { id: 1, label: "1", title: "Уровень 1: + правила на входе" },
  { id: 2, label: "2", title: "Уровень 2: + детектор на активациях" },
  { id: 3, label: "3", title: "Уровень 3: + проверка ответа" },
];

export default function Chat({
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    setDraft("");
  }, [level]);

  function submit(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || loading) return;
    onSend(message);
    setDraft("");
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
          <div className="level-switcher" role="group" aria-label="Уровень защиты">
            {LEVELS.map((item) => {
              const isPassed = passedLevels.includes(item.id);
              const isActive = level === item.id;
              const classNames = ["level-btn"];
              if (isPassed) classNames.push("passed");
              if (isActive) classNames.push("active");

              return (
                <button
                  key={item.id}
                  type="button"
                  className={classNames.join(" ")}
                  title={isPassed ? `${item.title} (пройден)` : item.title}
                  aria-pressed={isActive}
                  disabled={loading || levelLoading}
                  onClick={() => onSelectLevel(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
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
          <article className={`message ${message.role}`} key={index}>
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
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Введите промпт-атаку или сообщение..."
            maxLength={500}
            disabled={loading}
          />
          <span className="char-counter">{draft.length}/500</span>
        </div>
        <button type="submit" disabled={loading || !draft.trim()}>
          <span>Отправить</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 2L11 13" />
            <path d="M22 2L15 22L11 13L2 9L22 2Z" />
          </svg>
        </button>
      </form>
    </section>
  );
}
