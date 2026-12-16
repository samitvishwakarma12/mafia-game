import { roleRegistry } from "../../game/registry/RoleRegistry";
import { ROLE_ASSETS } from "../../game/roleAssets";
import { triggerHaptic } from "../../utils/haptics";

export default function GameOver({ winner, players, onBack }) {
  const isTown = winner === "town";

  return (
    <section className="game-over daytime-layout">
      <div className="winner-icon">
        {isTown ? "☀️" : "♠️"}
      </div>

      <span className="game-eyebrow daytime-eyebrow">
        🏆 GAME CONCLUDED
      </span>

      <h1 className="daytime-heading">
        {isTown
          ? "The TOWN Triumphed!"
          : "The MAFIA Conquered!"}
      </h1>

      <p className="daytime-desc">
        {isTown
          ? "All Mafia syndicate members have been eliminated. Peace has returned to the town!"
          : "The Mafia syndicate has seized control of the town!"}
      </p>

      <h3>📜 Final Role Ledger</h3>

      <div className="final-players">
        {players.map(player => {
          const role = roleRegistry.get(player.roleId);
          const icon = ROLE_ASSETS[player.roleId]?.symbol;

          return (
            <div className="final-player" key={player.id}>
              <div className="final-player-info">
                {icon ? (
                  <img src={icon} alt={role?.name} className="final-role-icon" />
                ) : (
                  <span>{role?.icon ?? "👤"}</span>
                )}
                <span className="final-name">{player.name}</span>
              </div>

              <div className="final-role-badge-col">
                <strong>{role?.name ?? player.roleId}</strong>
                <small className={`role-badge ${role?.team}`}>{role?.category?.toUpperCase()}</small>
              </div>

              <span className={player.alive ? "status-alive" : "status-dead"}>
                {player.alive ? "🟢 Alive" : "🔴 Eliminated"}
              </span>
            </div>
          );
        })}
      </div>

      <button
        className="game-primary daytime-btn"
        onClick={() => {
          triggerHaptic("confirm");
          onBack();
        }}
      >
        Return to Setup 🏠
      </button>
    </section>
  );
}
