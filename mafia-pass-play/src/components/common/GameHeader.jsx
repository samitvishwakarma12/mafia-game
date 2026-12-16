import HapticsToggle from "./HapticsToggle";
import MusicToggle from "./MusicToggle";
import { triggerHaptic } from "../../utils/haptics";

const PHASE_LABELS = {
  "action-handoff": "Night Handoff",
  action: "Night Action",
  "private-result": "Secret Intel",
  "night-summary": "Dawn Report",
  discussion: "Town Debate",
  "vote-handoff": "Ballot Handoff",
  vote: "Secret Ballot",
  "vote-summary": "Verdict",
  "game-over": "Game Over"
};

export default function GameHeader({
  isDaytimePhase,
  phase,
  round,
  aliveCount,
  totalCount,
  onBack
}) {
  const eliminatedCount = Math.max(0, (totalCount ?? aliveCount) - aliveCount);

  return (
    <header className="game-navbar">
      <div className="game-header-left">
        <div className="game-round">
          {isDaytimePhase ? "☀️" : "🌙"} ROUND {round}
        </div>
        <span className="game-phase-pill">
          {PHASE_LABELS[phase] ?? phase}
        </span>
      </div>

      <div className="game-header-right">
        <div className="game-status-chips">
          <span className="game-status alive-chip">
            ● {aliveCount} Alive
          </span>
          {eliminatedCount > 0 && (
            <span className="game-status dead-chip">
              ✕ {eliminatedCount} Fallen
            </span>
          )}
        </div>
        <MusicToggle compact />
        <HapticsToggle compact />
        {onBack && (
          <button
            type="button"
            className="hud-exit-btn"
            onClick={() => {
              triggerHaptic("tap");
              onBack();
            }}
            title="Return to game setup"
          >
            Setup
          </button>
        )}
      </div>
    </header>
  );
}
