import HapticsToggle from "./HapticsToggle";

export default function GameHeader({
  isDaytimePhase,
  round,
  aliveCount
}) {
  return (
    <header className="game-navbar">
      <div className="game-round">
        {isDaytimePhase ? "☀️" : "🌙"} ROUND {round}
      </div>

      <div className="game-header-right">
        <HapticsToggle compact />
        <div className="game-status">
          👥 {aliveCount} alive
        </div>
      </div>
    </header>
  );
}
