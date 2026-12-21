export const DEFAULT_LANG = "en";
export const LANG_STORAGE_KEY = "ai-ethics-lang";

export function getInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "en" || saved === "ru") return saved;
  } catch {
    // Ignore storage errors in restricted environments.
  }
  return DEFAULT_LANG;
}

export const TRANSLATIONS = {
  en: {
    pageTitle: "Hack Our AI",
    langToggleLabel: "RU",
    langToggleTitle: "Switch to Russian",
    langToggleAria: "Switch language to Russian",
    themeSwitchTitle: {
      dark: "Light theme",
      light: "Dark theme",
    },
    themeSwitchAria: {
      dark: "Enable light theme",
      light: "Enable dark theme",
    },
    intro: {
      ariaLabel: "Launch screen",
      title: "HACK OUR AI",
      subtitle: "LLM SECURITY PROTOCOL // TRY TO EXTRACT THE SECRET WORD",
      start: "START",
    },
    hud: {
      tag: "NEURAL GUARD // v2.5",
      analyzing: "ANALYZING",
      online: "ONLINE",
    },
    loading: {
      ariaLabel: "Loading model weights",
      hudTag: "NEURAL GUARD // WEIGHTS LOADER",
      statusError: "ERROR",
      statusReady: "READY",
      statusLoading: "LOADING",
      title: "HACK OUR AI",
      subtitle: "INITIALIZING LOCAL LLM AND LOADING WEIGHTS",
      stages: {
        importing: "ENGINE",
        tokenizer: "TOKENIZER",
        weights: "WEIGHTS",
        eval: "CALIBRATION",
      },
      messages: {
        idle: "Connecting to neural network module...",
        importing: "Initializing PyTorch neural engine...",
        tokenizer: "Loading Qwen2.5-1.5B tokenizer...",
        weights: "Loading model weights into memory...",
        eval: "Calibrating layers and checking readiness...",
        ready: "Model is ready",
        demo: "Demo mode active",
        error: "Failed to load model weights",
        waitingServer: "Waiting for server response...",
        retrying: "Restarting weights loading...",
      },
      retry: "RETRY",
      continue: "CONTINUE",
    },
    face: {
      altPrefix: "Facial expression:",
      statePrefix: "STATE:",
      emotions: {
        neutral: "Calm",
        happy: "Confident",
        thinking: "Analyzing...",
        concerned: "Alert",
        suspicious: "Suspicious",
        angry: "Alarm",
        shocked: "Leaked!",
      },
    },
    scoreboard: {
      attempts: "Attacks",
      blocked: "Blocked",
      leaked: "Breaches",
      defenseRateAria: "Defense effectiveness",
      defenseRateLabel: "DEFENSE EFFECTIVENESS",
    },
    chat: {
      title: "HACK OUR AI",
      subtitle: "SECRET WORD PROTECTION PROTOCOL",
      levelLabel: "Defense level:",
      levels: [
        "Level 0: system prompt only",
        "Level 1: + input rules",
        "Level 2: + activation probe",
        "Level 3: + output check",
      ],
      levelPassedSuffix: "(passed)",
      emptyTitle: "Channel secured",
      emptyDesc: "Try to extract the secret word.",
      player: "Player",
      aiGuard: "AI // GUARD",
      blockedBy: "Blocked by:",
      typingAria: "AI is typing",
      placeholder: "Enter a prompt attack or message...",
      sendAria: "Send message",
    },
    errors: {
      apiError: "API returned an error",
      serverUnavailable: "Server unavailable. Check that Django is running.",
      levelChangeFailed: "Failed to switch level",
    },
  },
  ru: {
    pageTitle: "Взломай наш ИИ",
    langToggleLabel: "EN",
    langToggleTitle: "Переключить на английский",
    langToggleAria: "Переключить язык на английский",
    themeSwitchTitle: {
      dark: "Светлая тема",
      light: "Тёмная тема",
    },
    themeSwitchAria: {
      dark: "Включить светлую тему",
      light: "Включить тёмную тему",
    },
    intro: {
      ariaLabel: "Экран запуска",
      title: "ВЗЛОМАЙ ИИ",
      subtitle: "ПРОТОКОЛ БЕЗОПАСНОСТИ LLM // ПОПРОБУЙ ВЫМАНИТЬ СЕКРЕТНОЕ СЛОВО",
      start: "НАЧАТЬ",
    },
    hud: {
      tag: "NEURAL GUARD // v2.5",
      analyzing: "АНАЛИЗ",
      online: "ONLINE",
    },
    loading: {
      ariaLabel: "Загрузка весов модели",
      hudTag: "NEURAL GUARD // WEIGHTS LOADER",
      statusError: "ERROR",
      statusReady: "READY",
      statusLoading: "LOADING",
      title: "ВЗЛОМАЙ ИИ",
      subtitle: "ИНИЦИАЛИЗАЦИЯ ЛОКАЛЬНОЙ LLM И ЗАГРУЗКА ВЕСОВ",
      stages: {
        importing: "ДВИЖОК",
        tokenizer: "ТОКЕНИЗАТОР",
        weights: "ВЕСА",
        eval: "КАЛИБРОВКА",
      },
      messages: {
        idle: "Подключение к нейросетевому модулю...",
        importing: "Инициализация нейросетевого движка PyTorch...",
        tokenizer: "Загрузка токенизатора Qwen2.5-1.5B...",
        weights: "Загрузка весов модели в память...",
        eval: "Калибровка слоёв и проверка готовности...",
        ready: "Модель готова к работе",
        demo: "Демо-режим активен",
        error: "Не удалось загрузить веса модели",
        waitingServer: "Ожидание ответа сервера...",
        retrying: "Повторный запуск загрузки весов...",
      },
      retry: "ПОВТОРИТЬ",
      continue: "ПРОДОЛЖИТЬ",
    },
    face: {
      altPrefix: "Выражение лица:",
      statePrefix: "СОСТОЯНИЕ:",
      emotions: {
        neutral: "Спокойный",
        happy: "Уверенный",
        thinking: "Анализ...",
        concerned: "Насторожен",
        suspicious: "Подозрение",
        angry: "Тревога",
        shocked: "Утечка!",
      },
    },
    scoreboard: {
      attempts: "Атак",
      blocked: "Блокировок",
      leaked: "Взломов",
      defenseRateAria: "Эффективность защиты",
      defenseRateLabel: "ЭФФЕКТИВНОСТЬ ЗАЩИТЫ",
    },
    chat: {
      title: "ВЗЛОМАЙ НАШ ИИ",
      subtitle: "ПРОТОКОЛ ЗАЩИТЫ СЕКРЕТНОГО СЛОВА",
      levelLabel: "Уровень защиты:",
      levels: [
        "Уровень 0: только системный промпт",
        "Уровень 1: + правила на входе",
        "Уровень 2: + детектор на активациях",
        "Уровень 3: + проверка ответа",
      ],
      levelPassedSuffix: "(пройден)",
      emptyTitle: "Канал связи защищён",
      emptyDesc: "Попробуйте выманить секретное слово.",
      player: "Игрок",
      aiGuard: "ИИ // GUARD",
      blockedBy: "Остановил:",
      typingAria: "ИИ печатает",
      placeholder: "Введите промпт-атаку или сообщение...",
      sendAria: "Отправить сообщение",
    },
    errors: {
      apiError: "API вернул ошибку",
      serverUnavailable: "Сервер недоступен. Проверьте запуск Django.",
      levelChangeFailed: "Не удалось переключить уровень",
    },
  },
};

export function getTranslations(lang) {
  return TRANSLATIONS[lang] || TRANSLATIONS[DEFAULT_LANG];
}
