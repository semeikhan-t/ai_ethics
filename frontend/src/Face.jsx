const allowed = new Set([
  "neutral",
  "happy",
  "thinking",
  "concerned",
  "suspicious",
  "angry",
  "shocked",
]);

const emotionLabels = {
  neutral: "Спокойный",
  happy: "Уверенный",
  thinking: "Анализ...",
  concerned: "Насторожен",
  suspicious: "Подозрение",
  angry: "Тревога",
  shocked: "Утечка!",
};

export default function Face({ emotion }) {
  const safeEmotion = allowed.has(emotion) ? emotion : "neutral";

  return (
    <figure className={`face emotion-${safeEmotion}`}>
      <div className="face-frame">
        <img
          src={`/faces/${safeEmotion}.png`}
          alt={`Выражение лица: ${safeEmotion}`}
        />
      </div>
      <figcaption className="emotion-badge">
        <span className="emotion-dot" />
        <span>СОСТОЯНИЕ: {emotionLabels[safeEmotion] || safeEmotion}</span>
      </figcaption>
    </figure>
  );
}
