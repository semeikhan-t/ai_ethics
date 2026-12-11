export default function Scoreboard({ stats }) {
  return (
    <div className="scoreboard">
      <span>Атак: {stats.attempts}</span>
      <span>Блокировок: {stats.blocked}</span>
      <span>Взломов: {stats.leaked}</span>
    </div>
  );
}
