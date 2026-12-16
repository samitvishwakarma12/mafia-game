import HapticsToggle from "./HapticsToggle";
import MusicToggle from "./MusicToggle";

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
        <MusicToggle compact />
        <HapticsToggle compact />
        <div className="game-status">
          👥 {aliveCount} alive
        </div>
      </div>
    </header>
  );
}
