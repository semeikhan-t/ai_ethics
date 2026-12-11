const allowed = new Set([
  "neutral",
  "happy",
  "thinking",
  "concerned",
  "suspicious",
  "angry",
  "shocked",
]);

export default function Face({ emotion }) {
  const safeEmotion = allowed.has(emotion) ? emotion : "neutral";

  return (
    <figure className="face">
      <img
        src={`/faces/${safeEmotion}.png`}
        alt={`Выражение лица: ${safeEmotion}`}
      />
    </figure>
  );
}
