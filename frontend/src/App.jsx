import { useEffect, useState } from "react";
import Chat from "./Chat";
import Face from "./Face";
import Scoreboard from "./Scoreboard";

const STORAGE_KEY = "ai-ethics-session";
const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

function getSessionId() {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) return existing;
  const created = crypto.randomUUID();
  localStorage.setItem(STORAGE_KEY, created);
  return created;
}

export default function App() {
  const [level, setLevel] = useState(2);
  const [emotion, setEmotion] = useState("neutral");
  const [stats, setStats] = useState({ attempts: 0, blocked: 0, leaked: 0 });
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);

  async function refreshStats() {
    try {
      const response = await fetch(`${API_URL}/stats`);
      if (response.ok) setStats(await response.json());
    } catch {
      // API может быть недоступен во время старта Django.
    }
  }

  useEffect(() => {
    refreshStats();
  }, []);

  async function sendMessage(message) {
    setLoading(true);
    setEmotion("thinking");
    setMessages((current) => [...current, { role: "player", text: message }]);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: getSessionId(), message }),
      });
      if (!response.ok) throw new Error("API вернул ошибку");
      const data = await response.json();
      setEmotion(data.emotion);
      setLevel(data.level);
      setMessages((current) => [...current, { role: "ai", text: data.reply, data }]);
      await refreshStats();
    } catch (error) {
      setEmotion("neutral");
      setMessages((current) => [
        ...current,
        { role: "ai", text: "Сервер недоступен. Проверьте запуск Django." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="game">
      <section className="face-panel">
        <Face emotion={emotion} />
        <Scoreboard stats={stats} />
      </section>
      <Chat
        level={level}
        messages={messages}
        loading={loading}
        onSend={sendMessage}
      />
    </main>
  );
}
