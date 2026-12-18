import { useEffect, useState } from "react";
import Chat from "./Chat";
import Face from "./Face";
import LoadingScreen from "./LoadingScreen";
import Scoreboard from "./Scoreboard";
import StarBorder from "./StarBorder";

const STORAGE_KEY = "ai-ethics-session";
const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

function getSessionId() {
  const existing = sessionStorage.getItem(STORAGE_KEY);
  if (existing) return existing;
  const created = crypto.randomUUID();
  sessionStorage.setItem(STORAGE_KEY, created);
  return created;
}

export default function App() {
  const [level, setLevel] = useState(0);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("ai-ethics-theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  });
  const [passedLevels, setPassedLevels] = useState([]);
  const [emotion, setEmotion] = useState("neutral");
  const [stats, setStats] = useState({ attempts: 0, blocked: 0, leaked: 0 });
  const [loading, setLoading] = useState(false);
  const [levelLoading, setLevelLoading] = useState(false);
  const [levelError, setLevelError] = useState("");
  const [messages, setMessages] = useState([]);
  const [modelReady, setModelReady] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ai-ethics-theme", theme);
  }, [theme]);

  async function refreshStats() {
    try {
      const sessionId = encodeURIComponent(getSessionId());
      const response = await fetch(`${API_URL}/stats?session_id=${sessionId}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
        if (typeof data.level === "number") {
          setLevel(data.level);
        }
        if (Array.isArray(data.passed_levels)) {
          setPassedLevels(data.passed_levels);
        }
      }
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
      if (data.leaked) {
        setPassedLevels((current) =>
          current.includes(data.level) ? current : [...current, data.level]
        );
      }
      setMessages((current) => [...current, { role: "ai", text: data.reply, data }]);
      await refreshStats();
    } catch {
      setEmotion("neutral");
      setMessages((current) => [
        ...current,
        { role: "ai", text: "Сервер недоступен. Проверьте запуск Django." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function changeLevel(nextLevel) {
    if (nextLevel === level) return;
    setLevelLoading(true);
    setLevelError("");
    try {
      const response = await fetch(`${API_URL}/admin/level`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: nextLevel }),
      });
      if (!response.ok) throw new Error("Не удалось сменить уровень");
      const data = await response.json();
      setLevel(data.level);
      setMessages([]);
      setEmotion("neutral");
    } catch {
      setLevelError("Не удалось переключить уровень");
    } finally {
      setLevelLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <video
        key={theme}
        className="bg-video"
        src={`/bg-loop(${theme}).mp4`}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <label className="theme-switch" title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}>
        <input
          type="checkbox"
          checked={theme === "dark"}
          onChange={(event) => setTheme(event.target.checked ? "dark" : "light")}
          aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
        />
        <span className="theme-switch__container" aria-hidden="true">
          <span className="theme-switch__clouds" />
          <span className="theme-switch__stars">
            <i /><i /><i /><i />
          </span>
          <span className="theme-switch__circle">
            <span className="theme-switch__sun-moon">
              <span className="theme-switch__moon">
                <span /><span /><span />
              </span>
            </span>
          </span>
        </span>
      </label>
      {!modelReady ? (
        <LoadingScreen apiUrl={API_URL} onReady={() => setModelReady(true)} />
      ) : !started ? (
        <section className="intro-screen" aria-label="Экран запуска">
          <div className="intro-logo-wrap">
            <h1 className="intro-neon-title">ВЗЛОМАЙ ИИ</h1>
          </div>
          <p className="intro-subtitle">
            ПРОТОКОЛ БЕЗОПАСНОСТИ LLM // ПОПРОБУЙ ВЫМАНИТЬ СЕКРЕТНОЕ СЛОВО
          </p>
          <StarBorder
            as="button"
            className="start-button"
            color="#a6f3fa"
            trailColor="#ea6fe0"
            duration={3.5}
            thickness={1.5}
            radius={14}
            trailLength={0.35}
            stars={2}
            glow={0.75}
            sparkle
            hover="lap"
            clickPulse
            theme={theme}
            backgroundColor="linear-gradient(135deg, rgba(168, 85, 247, 0.32) 0%, rgba(90, 174, 240, 0.28) 50%, rgba(234, 111, 224, 0.32) 100%)"
            borderColor="rgba(166, 243, 250, 0.38)"
            onClick={() => setStarted(true)}
          >
            <span className="start-button-glow-clip" aria-hidden="true">
              <span className="start-button-glow" />
            </span>
            <span className="start-button-text">НАЧАТЬ</span>
          </StarBorder>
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
            theme={theme}
            level={level}
            passedLevels={passedLevels}
            messages={messages}
            loading={loading}
            levelLoading={levelLoading}
            levelError={levelError}
            onSelectLevel={changeLevel}
            onSend={sendMessage}
          />
        </main>
      )}
    </div>
  );
}
