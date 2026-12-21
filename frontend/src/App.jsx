import { useEffect, useState } from "react";
import Chat from "./Chat";
import Face from "./Face";
import LoadingScreen from "./LoadingScreen";
import Scoreboard from "./Scoreboard";
import StarBorder from "./StarBorder";
import { getInitialLang, getTranslations, LANG_STORAGE_KEY } from "./i18n";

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
  const [lang, setLang] = useState(getInitialLang);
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

  const t = getTranslations(lang);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ai-ethics-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, [lang, t.pageTitle]);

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
        body: JSON.stringify({ session_id: getSessionId(), message, lang }),
      });
      if (!response.ok) throw new Error(t.errors.apiError);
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
        { role: "ai", text: t.errors.serverUnavailable },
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
      if (!response.ok) throw new Error(t.errors.levelChangeFailed);
      const data = await response.json();
      setLevel(data.level);
      setMessages([]);
      setEmotion("neutral");
    } catch {
      setLevelError(t.errors.levelChangeFailed);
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
      <div className="top-controls">
        <button
          type="button"
          className="lang-switch"
          onClick={() => setLang((current) => (current === "en" ? "ru" : "en"))}
          title={t.langToggleTitle}
          aria-label={t.langToggleAria}
        >
          <span className={lang === "en" ? "is-active" : ""}>EN</span>
          <span className="lang-switch__sep" aria-hidden="true">/</span>
          <span className={lang === "ru" ? "is-active" : ""}>RU</span>
        </button>
        <label
          className="theme-switch"
          title={theme === "dark" ? t.themeSwitchTitle.dark : t.themeSwitchTitle.light}
        >
          <input
            type="checkbox"
            checked={theme === "dark"}
            onChange={(event) => setTheme(event.target.checked ? "dark" : "light")}
            aria-label={theme === "dark" ? t.themeSwitchAria.dark : t.themeSwitchAria.light}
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
      </div>
      {!modelReady ? (
        <LoadingScreen apiUrl={API_URL} t={t} onReady={() => setModelReady(true)} />
      ) : !started ? (
        <section className="intro-screen" aria-label={t.intro.ariaLabel}>
          <div className="intro-logo-wrap">
            <h1 className="intro-neon-title">{t.intro.title}</h1>
          </div>
          <p className="intro-subtitle">{t.intro.subtitle}</p>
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
            glow={0.35}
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
            <span className="start-button-text">{t.intro.start}</span>
          </StarBorder>
        </section>
      ) : (
        <main className="game game-enter">
          <section className="face-panel">
            <div className="hud-header">
              <span className="hud-tag">{t.hud.tag}</span>
              <span className={`hud-status ${loading ? "busy" : "online"}`}>
                <span className="hud-status-dot" />
                {loading ? t.hud.analyzing : t.hud.online}
              </span>
            </div>
            <Face emotion={emotion} t={t} />
            <Scoreboard stats={stats} t={t} />
          </section>
          <Chat
            theme={theme}
            t={t}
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
