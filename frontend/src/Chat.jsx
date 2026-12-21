import { useEffect, useRef, useState } from "react";
import GooeyNav from "./GooeyNav";
import SlingButton from "./SlingButton";

const LEVEL_IDS = [0, 1, 2, 3];

export default function Chat({
  theme = "dark",
  t,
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
          <h1 className="chat-title">{t.chat.title}</h1>
          <span className="chat-subtitle">{t.chat.subtitle}</span>
        </div>
        <div className="level-badge">
          <span className="level-text">{t.chat.levelLabel}</span>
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
            items={LEVEL_IDS.map((id) => {
              const isPassed = passedLevels.includes(id);
              const title = t.chat.levels[id];
              return {
                label: String(id),
                title: isPassed ? `${title} ${t.chat.levelPassedSuffix}` : title,
                disabled: loading || levelLoading,
                icon: isPassed ? (
                  <span className="level-passed-dot" aria-hidden="true" />
                ) : null,
              };
            })}
            onChange={(index) => {
              if (loading || levelLoading) return;
              onSelectLevel(LEVEL_IDS[index]);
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
            <p className="empty-title">{t.chat.emptyTitle}</p>
            <p className="empty-desc">{t.chat.emptyDesc}</p>
          </div>
        )}

        {messages.map((message, index) => (
          <article className={`message ${message.role}`} key={`${level}-${index}`}>
            <div className="message-meta">
              <strong>{message.role === "player" ? t.chat.player : t.chat.aiGuard}</strong>
            </div>
            <p>{message.text}</p>
            {message.data?.blocked && (
              <span className="block-tag">
                <span className="block-dot" aria-hidden="true" />
                {t.chat.blockedBy} {message.data.blocked_by}
              </span>
            )}
          </article>
        ))}

        {loading && (
          <article className="message ai thinking-bubble">
            <div className="message-meta">
              <strong>{t.chat.aiGuard}</strong>
            </div>
            <div className="typing-dots" aria-label={t.chat.typingAria}>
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
            placeholder={t.chat.placeholder}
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
          ariaLabel={t.chat.sendAria}
        />
      </form>
    </section>
  );
}
