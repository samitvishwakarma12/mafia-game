export default function NightSummary({
  nightResult,
  aliveCount,
  onContinue
}) {
  const hasEliminations = nightResult?.eliminated?.length > 0;
  const notifications = nightResult?.notifications ?? [];

  return (
    <section className="game-layout daytime-layout">
      <span className="game-eyebrow daytime-eyebrow">
        {hasEliminations ? "🩸 BLOODY NIGHT" : "☀️ SILENT MORNING"}
      </span>

      <h1 className="daytime-heading">
        {hasEliminations
          ? "Tragedy struck under the cover of darkness..."
          : "The morning sun rises over the town..."}
      </h1>

      {hasEliminations ? (
        <div className="elimination-list">
          {nightResult.eliminated.map(player => (
            <div
              className="elimination-item daytime-elimination"
              key={player.id}
            >
              <h2>💀 {player.name}</h2>
              <p>Was found eliminated this morning.</p>
              <strong>{aliveCount} Players remaining</strong>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-elimination daytime-box">
          🕊️ Peaceful Morning! No one was eliminated last night.
        </div>
      )}

      {nightResult?.savedPlayerName && (
        <div className="doctor-save-banner daytime-banner">
          🏥 <strong>Miraculous Save:</strong> Protection intervened to save{" "}
          <strong>{nightResult.savedPlayerName}</strong> from being eliminated!
        </div>
      )}

      {notifications.length > 0 && (
        <div className="night-notifications">
          {notifications.map((note, index) => (
            <div className="notification-bubble" key={index}>
              {note}
            </div>
          ))}
        </div>
      )}

      <button className="game-primary daytime-btn" onClick={onContinue}>
        Start Discussion 🗣️
      </button>
    </section>
  );
}
