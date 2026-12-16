import { useState } from "react";
import "./RoleReveal.css";

import { roleRegistry } from "../game/registry/RoleRegistry";
import { ROLE_ASSETS } from "../game/roleAssets";
import { triggerHaptic } from "../utils/haptics";

function RoleReveal({ players, onComplete, onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const currentPlayer = players[currentIndex];
  const currentRole = roleRegistry.get(currentPlayer.roleId);

  const mafiaTeammates = players.filter(
    (player) =>
      roleRegistry.get(player.roleId)?.team === "mafia" &&
      player.id !== currentPlayer.id
  );

  const partner = currentPlayer.partnerId
    ? players.find(p => p.id === currentPlayer.partnerId)
    : null;

  const handleNext = () => {
    triggerHaptic("confirm");
    if (currentIndex === players.length - 1) {
      onComplete(players);
      return;
    }

    setCurrentIndex((index) => index + 1);
    setRevealed(false);
  };

  if (!currentPlayer || !currentRole) {
    return (
      <main className="reveal-page">
        <div className="reveal-container">
          <h2>Something went wrong.</h2>
          <button className="reveal-back" onClick={onBack}>
            Back to rules
          </button>
        </div>
      </main>
    );
  }

  const portraitSrc = ROLE_ASSETS[currentPlayer.roleId]?.personified;

  return (
    <main className="reveal-page">
      <div className="reveal-container">
        <div className="reveal-progress">
          <span>ROLE DISTRIBUTION</span>
          <span>
            {currentIndex + 1} / {players.length}
          </span>
        </div>

        <div className="reveal-progress-track">
          <div
            className="reveal-progress-fill"
            style={{
              width: `${((currentIndex + 1) / players.length) * 100}%`
            }}
          />
        </div>

        {!revealed ? (
          <section className="reveal-handoff">
            <div className="reveal-lock">🔒</div>

            <span className="reveal-eyebrow">
              PASS THE DEVICE
            </span>

            <h1>{currentPlayer.name}</h1>

            <p>
              Make sure nobody else is looking at the screen.
              When you're ready, reveal your role.
            </p>

            <button
              className="reveal-primary"
              onClick={() => {
                triggerHaptic("reveal");
                setRevealed(true);
              }}
            >
              Reveal my role
            </button>
          </section>
        ) : (
          <section className="reveal-role-card">
            <span className="reveal-eyebrow">
              YOUR ROLE · {currentRole.category?.toUpperCase()}
            </span>

            <div className={`reveal-role-icon ${currentRole.team}`}>
              {portraitSrc ? (
                <img
                  src={portraitSrc}
                  alt={currentRole.name}
                  className="role-svg-portrait-reveal"
                />
              ) : (
                currentRole.icon ?? "?"
              )}
            </div>

            <span className={`reveal-team ${currentRole.team}`}>
              {currentRole.team === "mafia" ? "MAFIA SYNDICATE" : "TOWN ALLIANCE"}
            </span>

            <h1>{currentRole.name}</h1>

            <p>{currentRole.description}</p>

            {currentRole.action && (
              <div className="reveal-ability">
                <span>YOUR ABILITY</span>

                <strong>{currentRole.action.label}</strong>

                <p>{currentRole.action.description}</p>
              </div>
            )}

            {currentRole.id === "best_friends" && partner && (
              <div className="reveal-teammates">
                <span>YOUR BEST FRIEND</span>
                <p>
                  <strong>{partner.name}</strong> is your bonded partner. If one of you is targeted for death, the other dies instead!
                </p>
              </div>
            )}

            {currentRole.team === "mafia" && (
              <div className="reveal-teammates">
                <span>YOUR MAFIA TEAMMATES</span>

                {mafiaTeammates.length > 0 ? (
                  <p>
                    {mafiaTeammates
                      .map((p) => `${p.name} (${roleRegistry.get(p.roleId)?.name})`)
                      .join(", ")}
                  </p>
                ) : (
                  <p>You are the only member of the Mafia syndicate.</p>
                )}
              </div>
            )}

            <button
              className="reveal-primary"
              onClick={handleNext}
            >
              {currentIndex === players.length - 1
                ? "Finish role distribution"
                : "Hide role and continue"}
            </button>
          </section>
        )}

        <button className="reveal-back" onClick={onBack}>
          Back to rules
        </button>
      </div>
    </main>
  );
}

export default RoleReveal;
