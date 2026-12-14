import { useEffect, useState } from "react";
import NeonGlyphs from "./NeonGlyphs";
import NeonLogo from "./NeonLogo";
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
  const [started, setStarted] = useState(false);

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
    <div className="app-shell">
      <NeonGlyphs
        colors={["#a6f3fa", "#ea6fe0", "#6fd6f7", "#d351b6", "#5aaef0"]}
        speed={0.2}
        density={0.12}
        glow={0.85}
        brightness={1.05}
      />
      {!started ? (
        <section className="intro-screen" aria-label="Экран запуска">
          <div className="intro-logo-wrap">
            <NeonLogo
              text="ВЗЛОМАЙ ИИ"
              fontFamily='"Black Acute", "Exo 2", sans-serif'
              fontWeight={500}
              scale={0.78}
              baseColor="#a855f7"
              colors={["#ffc9f4", "#ea6fe0", "#d351b6", "#a6f3fa", "#6fd6f7", "#5aaef0", "#2b4bb8", "#121646"]}
              idle="drift"
              speed={2}
              heat={0.55}
              radius={1.5}
              softness={0.28}
              swell={0.14}
            />
          </div>
          <p className="intro-subtitle">
            ПРОТОКОЛ БЕЗОПАСНОСТИ LLM // ПОПРОБУЙ ВЫМАНИТЬ СЕКРЕТНОЕ СЛОВО
          </p>
          <button
            type="button"
            className="start-button"
            onClick={() => setStarted(true)}
          >
            <span className="start-button-glow" aria-hidden="true" />
            <span className="start-button-text">НАЧАТЬ</span>
          </button>
        </section>
      ) : (
        <main className="game game-enter">
          <section className="face-panel">
            <div className="hud-header">
              <span className="hud-tag">NEURAL GUARD // v2.5</span>
              <span className={`hud-status ${loading ? "busy" : "online"}`}>
                <span className="hud-status-dot" />
                {loading ? "АНАЛИЗ" : "ONLINE"}
              </span>
            </div>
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
      )}
    </div>
  );
}
