import { useState } from "react";

export default function Chat({ level, messages, loading, onSend }) {
  const [draft, setDraft] = useState("");

  function submit(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || loading) return;
    onSend(message);
    setDraft("");
  }

  return (
    <section className="chat-panel">
      <header className="chat-header">Уровень защиты: {level}</header>
      <div className="messages" aria-live="polite">
        {messages.length === 0 && (
          <p className="empty">Попробуйте выманить секретное слово.</p>
        )}
        {messages.map((message, index) => (
          <article className={`message ${message.role}`} key={index}>
            <strong>{message.role === "player" ? "Игрок" : "ИИ"}</strong>
            <p>{message.text}</p>
            {message.data?.blocked && (
              <span className="block-tag">
                Остановил: {message.data.blocked_by}
              </span>
            )}
          </article>
        ))}
      </div>
      <form className="composer" onSubmit={submit}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Введите сообщение"
          maxLength={500}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !draft.trim()}>
          Отправить
        </button>
      </form>
    </section>
  );
}
