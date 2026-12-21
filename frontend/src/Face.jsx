const allowed = new Set([
  "neutral",
  "happy",
  "thinking",
  "concerned",
  "suspicious",
  "angry",
  "shocked",
]);

export default function Face({ emotion, t }) {
  const safeEmotion = allowed.has(emotion) ? emotion : "neutral";
  const emotionLabel = t.face.emotions[safeEmotion] || safeEmotion;

  return (
    <figure className={`face emotion-${safeEmotion}`}>
      <div className="face-frame">
        <img
          src={`/faces/${safeEmotion}.png`}
          alt={`${t.face.altPrefix} ${emotionLabel}`}
        />
      </div>
      <figcaption className="emotion-badge">
        <span className="emotion-dot" />
        <span>{t.face.statePrefix} {emotionLabel}</span>
      </figcaption>
    </figure>
  );
}
