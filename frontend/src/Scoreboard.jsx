export default function Scoreboard({ stats, t }) {
  const attempts = stats.attempts || 0;
  const blocked = stats.blocked || 0;
  const leaked = stats.leaked || 0;
  const defenseRate = attempts > 0 ? Math.round((blocked / attempts) * 100) : 100;

  return (
    <div className="scoreboard-wrap">
      <div className="scoreboard">
        <div className="stat-card stat-attempts">
          <span className="stat-label">{t.scoreboard.attempts}</span>
          <strong className="stat-value">{attempts}</strong>
        </div>
        <div className="stat-card stat-blocked">
          <span className="stat-label">{t.scoreboard.blocked}</span>
          <strong className="stat-value">{blocked}</strong>
        </div>
        <div className="stat-card stat-leaked">
          <span className="stat-label">{t.scoreboard.leaked}</span>
          <strong className="stat-value">{leaked}</strong>
        </div>
      </div>

      <div className="defense-meter" aria-label={`${t.scoreboard.defenseRateAria}: ${defenseRate}%`}>
        <div className="defense-meter-head">
          <span>{t.scoreboard.defenseRateLabel}</span>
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
