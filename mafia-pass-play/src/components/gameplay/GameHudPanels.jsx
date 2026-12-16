import { useState } from "react";
import { triggerHaptic } from "../../utils/haptics";

const TIMELINE_STEPS = [
  { id: "night", label: "Nightfall", icon: "🌙", phases: ["action-handoff", "action", "private-result"] },
  { id: "dawn", label: "Dawn Report", icon: "🌅", phases: ["night-summary"] },
  { id: "debate", label: "Discussion", icon: "💬", phases: ["discussion"] },
  { id: "ballot", label: "Secret Vote", icon: "🗳️", phases: ["vote-handoff", "vote"] },
  { id: "verdict", label: "Verdict", icon: "⚖️", phases: ["vote-summary", "game-over"] }
];

export function PhaseTimeline({ phase }) {
  const activeIdx = TIMELINE_STEPS.findIndex((s) => s.phases.includes(phase));

  return (
    <nav className="hud-timeline" aria-label="Round phase progress">
      {TIMELINE_STEPS.map((step, idx) => {
        const isActive = idx === activeIdx;
        const isDone = activeIdx > idx;
        return (
          <div
            key={step.id}
            className={`hud-timeline-step ${isActive ? "is-active" : ""} ${isDone ? "is-done" : ""}`}
          >
            <span className="hud-timeline-icon" aria-hidden="true">{step.icon}</span>
            <span className="hud-timeline-label">{step.label}</span>
          </div>
        );
      })}
    </nav>
  );
}

export function RosterPanel({
  players,
  canQuickSelect,
  eligibleIds,
  selectedTarget,
  currentActorId,
  onQuickSelect
}) {
  const [filter, setFilter] = useState("all");

  const aliveCount = players.filter((p) => p.alive).length;
  const deadCount = players.length - aliveCount;

  const filtered = players.filter((p) => {
    if (filter === "alive") return p.alive;
    if (filter === "dead") return !p.alive;
    return true;
  });

  return (
    <aside className="hud-panel hud-roster-panel" aria-label="Player Roster">
      <div className="hud-panel-head">
        <div>
          <span className="hud-panel-eyebrow">TOWN LEDGER</span>
          <h2>Player Roster</h2>
        </div>
        <span className="hud-count-badge">{aliveCount}/{players.length}</span>
      </div>

      <div className="hud-filter-row">
        {[
          { id: "all", label: `All (${players.length})` },
          { id: "alive", label: `Alive (${aliveCount})` },
          { id: "dead", label: `Fallen (${deadCount})` }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`hud-filter-pill ${filter === tab.id ? "active" : ""}`}
            onClick={() => {
              triggerHaptic("tap");
              setFilter(tab.id);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {canQuickSelect && (
        <div className="hud-quick-hint">
          Tap an eligible player below to target them directly.
        </div>
      )}

      <ul className="hud-roster-list">
        {filtered.map((p) => {
          const isEligible = canQuickSelect && eligibleIds.has(p.id);
          const isSelected = canQuickSelect && selectedTarget === p.id;
          const isSelf = currentActorId === p.id;

          return (
            <li key={p.id}>
              <button
                type="button"
                disabled={!isEligible}
                onClick={() => {
                  if (!isEligible) return;
                  if (canQuickSelect === "vote") {
                    triggerHaptic("select");
                  }
                  onQuickSelect(p.id);
                }}
                className={`hud-roster-item ${p.alive ? "is-alive" : "is-dead"} ${
                  isEligible ? "is-selectable" : ""
                } ${isSelected ? "is-selected" : ""}`}
              >
                <span className="hud-roster-dot" aria-hidden="true" />
                <span className="hud-roster-name">
                  {p.name}
                  {isSelf ? " (You)" : ""}
                </span>
                <span className="hud-roster-state">
                  {isSelected ? "✓ Target" : p.alive ? "Alive" : "Fallen"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export function ChroniclePanel({
  chronicle,
  phase,
  round,
  turnProgress,
  timeLeft
}) {
  return (
    <aside className="hud-panel hud-chronicle-panel" aria-label="Round Chronicle and Telemetry">
      <div className="hud-panel-head">
        <div>
          <span className="hud-panel-eyebrow">TELEMETRY</span>
          <h2>Round {round} Status</h2>
        </div>
      </div>

      {turnProgress && (
        <div className="hud-progress-card">
          <div className="hud-progress-row">
            <span>{turnProgress.label}</span>
            <strong>{turnProgress.current} / {turnProgress.total}</strong>
          </div>
          <div className="hud-progress-track">
            <div
              className="hud-progress-fill"
              style={{
                width: `${Math.min(100, (turnProgress.current / Math.max(1, turnProgress.total)) * 100)}%`
              }}
            />
          </div>
        </div>
      )}

      {phase === "discussion" && (
        <div className="hud-timer-pill">
          <span>⏳ Debate Clock</span>
          <strong>
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
          </strong>
        </div>
      )}

      <div className="hud-chronicle-head">
        <span className="hud-panel-eyebrow">PUBLIC CHRONICLE</span>
      </div>

      {chronicle.length === 0 ? (
        <div className="hud-chronicle-empty">
          No public events recorded yet. Survive the first night to unlock dawn reports.
        </div>
      ) : (
        <ul className="hud-chronicle-list">
          {chronicle.map((entry, idx) => (
            <li key={idx} className={`hud-chronicle-item ${entry.kind}`}>
              <span className="hud-chronicle-tag">
                R{entry.round} · {entry.phase === "night" ? "🌙" : "☀️"}
              </span>
              <p>{entry.text}</p>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
