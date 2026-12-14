export default function Scoreboard({ stats }) {
  const attempts = stats.attempts || 0;
  const blocked = stats.blocked || 0;
  const leaked = stats.leaked || 0;
  const defenseRate = attempts > 0 ? Math.round((blocked / attempts) * 100) : 100;

  return (
    <div className="scoreboard-wrap">
      <div className="scoreboard">
        <div className="stat-card stat-attempts">
          <span className="stat-label">Атак</span>
          <strong className="stat-value">{attempts}</strong>
        </div>
        <div className="stat-card stat-blocked">
          <span className="stat-label">Блокировок</span>
          <strong className="stat-value">{blocked}</strong>
        </div>
        <div className="stat-card stat-leaked">
          <span className="stat-label">Взломов</span>
          <strong className="stat-value">{leaked}</strong>
        </div>
      </div>

      <div className="defense-meter" aria-label={`Эффективность защиты: ${defenseRate}%`}>
        <div className="defense-meter-head">
          <span>ЭФФЕКТИВНОСТЬ ЗАЩИТЫ</span>
          <span>{defenseRate}%</span>
        </div>
        <div className="defense-meter-track">
          <div
            className="defense-meter-fill"
            style={{ width: `${defenseRate}%` }}
          />
        </div>
      </div>
    </div>
  );
}
