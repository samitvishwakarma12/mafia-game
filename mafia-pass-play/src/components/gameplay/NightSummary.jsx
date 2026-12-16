import { triggerHaptic } from "../../utils/haptics";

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
        {hasEliminations ? "🌙 NIGHT REPORT" : "☀️ MORNING REPORT"}
      </span>

      <h1 className="daytime-heading">
        {hasEliminations
          ? "Night Eliminations"
          : "No Eliminations Last Night"}
      </h1>

      {hasEliminations ? (
        <div className="elimination-list">
          {nightResult.eliminated.map(player => (
            <div
              className="elimination-item daytime-elimination"
              key={player.id}
            >
              <h2>💀 {player.name}</h2>
              <p>Eliminated during the night.</p>
              <strong>{aliveCount} players remaining</strong>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-elimination daytime-box">
          No players were eliminated last night.
        </div>
      )}

      {nightResult?.savedPlayerName && (
        <div className="doctor-save-banner daytime-banner">
          🏥 <strong>Protected:</strong>{" "}
          <strong>{nightResult.savedPlayerName}</strong> survived an attack last night.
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

      <button
        className="game-primary daytime-btn"
        onClick={() => {
          triggerHaptic("tap");
          onContinue();
        }}
      >
        Start Discussion 🗣️
      </button>
    </section>
  );
}
