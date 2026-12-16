import { useEffect, useMemo, useState } from "react";
import ErrorMessage from "../common/ErrorMessage";
import { triggerHaptic } from "../../utils/haptics";

export default function Voting({
  alivePlayers,
  voter,
  selectedTarget,
  setSelectedTarget,
  onDayHack,
  dayHackedTargetId,
  error,
  onSubmit
}) {
  const [hackerTarget, setHackerTarget] = useState(dayHackedTargetId || "");
  const isHacker = voter?.roleId === "hacker";

  const votablePlayers = useMemo(
    () => (voter ? alivePlayers.filter(player => player.id !== voter.id) : []),
    [alivePlayers, voter]
  );

  useEffect(() => {
    if (!voter) return;
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const num = Number(e.key);
      if (num >= 1 && num <= 9 && votablePlayers[num - 1]) {
        triggerHaptic("select");
        setSelectedTarget(votablePlayers[num - 1].id);
      } else if (e.key === "0") {
        triggerHaptic("tap");
        setSelectedTarget("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [voter, votablePlayers, setSelectedTarget]);

  if (!voter) return null;

  const selectedPlayer = votablePlayers.find(p => p.id === selectedTarget);

  const handleHackerSelect = (targetId) => {
    triggerHaptic("warning");
    setHackerTarget(targetId);
    if (onDayHack) {
      onDayHack(targetId);
    }
  };

  return (
    <section className="game-layout daytime-layout voting-phase">
      <span className="game-eyebrow daytime-eyebrow">
        ⚖️ SECRET TOWN VOTING
      </span>

      <h1 className="daytime-heading">
        Who do you think is suspicious?
      </h1>

      <p className="daytime-desc">
        Select the player you believe belongs to the Mafia syndicate.
        Your vote will remain a SECRET.
      </p>

      {/* Elder Note */}
      {voter.roleId === "elder" && (
        <div className="elder-voting-badge">
          📜 <strong>Elder Status:</strong> If this voting session ends in a tie, your chosen target will be lynched!
        </div>
      )}

      {/* Politician Note */}
      {voter.roleId === "politician" && (
        <div className="politician-voting-badge">
          🏛️ <strong>Politician Immunity:</strong> You cannot be lynched by this vote.
        </div>
      )}

      {/* Hacker Daytime Ability Terminal */}
      {isHacker && (
        <div className="hacker-voting-terminal">
          <div className="terminal-header">
            💻 <strong>HACKER TERMINAL (Daytime Ability)</strong>
          </div>
          <p>Select a player to block from performing their action tonight:</p>
          <div className="hacker-targets">
            {alivePlayers
              .filter(p => p.id !== voter.id)
              .map(player => (
                <button
                  key={player.id}
                  type="button"
                  className={
                    hackerTarget === player.id
                      ? "hacker-target-btn selected"
                      : "hacker-target-btn"
                  }
                  onClick={() => handleHackerSelect(player.id)}
                >
                  ⚡ {player.name}
                </button>
              ))}
          </div>
          {hackerTarget && (
            <small className="hacker-status">
              Locked on: {alivePlayers.find(p => p.id === hackerTarget)?.name}
            </small>
          )}
        </div>
      )}

      <div className="voting-instructions">
        <span>🗳️</span>
        <div>
          <strong>Make your decision carefully</strong>
          <p>Once submitted, your vote cannot be changed.</p>
        </div>
      </div>

      <div className="target-list daytime-target-list target-list-grid">
        {votablePlayers.map((player, idx) => (
            <button
              key={player.id}
              type="button"
              className={
                selectedTarget === player.id
                  ? "target-option daytime-target selected"
                  : "target-option daytime-target"
              }
              onClick={() => {
                triggerHaptic("select");
                setSelectedTarget(player.id);
              }}
            >
              <span className="target-option-main">
                {idx < 9 && <kbd className="target-hotkey">{idx + 1}</kbd>}
                <span>👤 {player.name}</span>
              </span>

              <span className="vote-selection-indicator">
                {selectedTarget === player.id ? "✓" : ""}
              </span>
            </button>
          ))}
      </div>

      <button
        type="button"
        className={
          selectedTarget === ""
            ? "target-option daytime-abstain selected"
            : "target-option daytime-abstain"
        }
        onClick={() => {
          triggerHaptic("tap");
          setSelectedTarget("");
        }}
      >
        💤 No vote (Abstain)
      </button>

      <ErrorMessage error={error} />

      <div className="hud-action-dock daytime-dock">
        <div className="hud-selection-summary">
          <span>BALLOT</span>
          <strong>{selectedPlayer ? selectedPlayer.name : "Abstain (No Vote)"}</strong>
        </div>
        <button className="game-primary daytime-btn" onClick={onSubmit}>
          Submit Vote 🔒
        </button>
      </div>
    </section>
  );
}
