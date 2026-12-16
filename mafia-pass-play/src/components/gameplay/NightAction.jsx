import { useEffect } from "react";
import ErrorMessage from "../common/ErrorMessage";
import { ROLE_ASSETS } from "../../game/roleAssets";
import { roleRegistry } from "../../game/registry/RoleRegistry";
import { triggerHaptic } from "../../utils/haptics";

export default function NightAction({
  player,
  role,
  players,
  eligibleTargets,
  selectedTarget,
  setSelectedTarget,
  actionAbstained,
  setActionAbstained,
  psychicSubType,
  setPsychicSubType,
  necroSubTargetId,
  setNecroSubTargetId,
  knownSpyIntel,
  detectiveReport,
  error,
  onSubmit
}) {
  const abstainLabels = {
    mafiaVote: "Don't Kill Anyone",
    protect: "Don't heal anyone tonight",
    nurseProtect: "Don't assist anyone tonight",
    perjury: "Don't issue a perjury decree",
    investigate: "Don't investigate anyone",
    vigilanteKill: "Don't shoot anyone tonight (Save shot)",
    track: "Don't stake out anyone",
    spyInvestigate: "Don't infiltrate anyone",
    hack: "Don't hack anyone tonight",
    necromance: "Don't channel anyone tonight",
    psychicPower: "Don't commune with spirits (Save power)"
  };

  const canAbstain = Boolean(
    role && abstainLabels[role.action?.type]
  );

  useEffect(() => {
    if (!player || !role) return;
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (!player.hacked && role.action) {
        const num = Number(e.key);
        if (num >= 1 && num <= 9 && eligibleTargets[num - 1]) {
          triggerHaptic("select");
          setSelectedTarget(eligibleTargets[num - 1].id);
          setActionAbstained(false);
        } else if (e.key === "0" && canAbstain) {
          triggerHaptic("tap");
          setSelectedTarget("");
          setActionAbstained(true);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [player, role, eligibleTargets, canAbstain, setSelectedTarget, setActionAbstained]);

  if (!player || !role) return null;

  const selectAbstain = () => {
    triggerHaptic("tap");
    setSelectedTarget("");
    setActionAbstained(true);
  };

  const assets = ROLE_ASSETS[role.id] || {};
  const partner = player.partnerId ? players.find(p => p.id === player.partnerId) : null;
  const isDeadTarget = role.targetRule === "dead";
  const selectedDeadPlayer = isDeadTarget && selectedTarget ? players.find(p => p.id === selectedTarget) : null;
  const selectedDeadRole = selectedDeadPlayer ? roleRegistry.get(selectedDeadPlayer.roleId) : null;
  const deadHasActiveAbility = selectedDeadRole?.action !== null;
  const alivePlayers = players.filter(p => p.alive);
  const selectedTargetObj = players.find(p => p.id === selectedTarget);

  return (
    <section className="action-card">
      <span className="game-eyebrow">
        🔐 KEEP YOUR ROLES SECRET
      </span>

      <div className={`role-display ${role.team}`}>
        <div className="role-display-icon">
          {assets.personified ? (
            <img
              src={assets.personified}
              alt={role.name}
              className="role-svg-portrait-action"
            />
          ) : (
            role.icon ?? "❓"
          )}
        </div>
        <span>{role.team.toUpperCase()} ALLIANCE · {role.category?.toUpperCase()}</span>
        <h1>{role.name}</h1>
        <p>{role.description}</p>
      </div>

      {/* Best Friends Connection */}
      {role.id === "best_friends" && (
        <div className="teammates info-box">
          <strong>🤝 Your Best Friend:</strong>
          <p>
            {partner
              ? `${partner.name} (${partner.alive ? "🟢 Alive" : "🔴 Deceased"})`
              : "No partner assigned."}
          </p>
          <small>If one of you is targeted for death, the other sacrifices themselves and dies instead!</small>
        </div>
      )}

      {/* Soldier Armor Status */}
      {role.id === "soldier" && (
        <div className="teammates info-box">
          <strong>🛡️ Body Armor Status:</strong>
          <p>
            {player.shieldUsed
              ? "❌ Broken (Used in earlier attack)"
              : "🟢 Active (Will absorb your next lethal attack)"}
          </p>
        </div>
      )}

      {/* Politician Immunity Note */}
      {role.id === "politician" && (
        <div className="teammates info-box">
          <strong>🏛️ State Immunity:</strong>
          <p>Town votes cannot eliminate you. If the town tries to lynch you, you will safely survive.</p>
        </div>
      )}

      {/* Elder Tie Breaker Note */}
      {role.id === "elder" && (
        <div className="teammates info-box">
          <strong>📜 Elder Authority:</strong>
          <p>In the event of a tie during town voting, whoever you voted for will be lynched.</p>
        </div>
      )}

      {/* Detective Stakeout Report */}
      {role.id === "detective" && detectiveReport && (
        <div className="teammates intel-box">
          <strong>🕵️ Last Night's Stakeout Report:</strong>
          <p>{detectiveReport}</p>
        </div>
      )}

      {/* Mafia Teammates & Spy Intel */}
      {role.team === "mafia" && (
        <div className="teammates">
          <strong>👥 Mafia Syndicate Members:</strong>
          <p>
            {players
              .filter(
                p => roleRegistry.get(p.roleId)?.team === "mafia" && p.id !== player.id && p.alive
              )
              .map(p => `${p.name} (${roleRegistry.get(p.roleId)?.name})`)
              .join(", ") || "You are currently the only alive Mafia member."}
          </p>

          {knownSpyIntel && knownSpyIntel.length > 0 && (
            <div className="spy-intel-summary">
              <strong>🕶️ Discovered Intel (Spy):</strong>
              <ul>
                {knownSpyIntel.map((intel, idx) => (
                  <li key={idx}>
                    {intel.targetName}: <strong>{intel.roleName}</strong> ({intel.team})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Hacked notification */}
      {player.hacked && (
        <div className="hacked-warning">
          ⚠️ <strong>SYSTEM HACKED:</strong> Your abilities are disabled tonight due to a cyber-attack.
        </div>
      )}

      {/* Role Action Section */}
      {!player.hacked && role.action && (
        <>
          <h3>🎯 {role.action.label}</h3>
          <p>{role.action.description}</p>

          {/* Psychic Special Mode Selector */}
          {role.id === "psychic" && (
            <div className="action-mode-selector">
              <button
                type="button"
                className={psychicSubType === "revive" ? "mode-btn active" : "mode-btn"}
                onClick={() => {
                  triggerHaptic("select");
                  setPsychicSubType("revive");
                }}
              >
                ✨ Revive Soul to Life
              </button>
              <button
                type="button"
                className={psychicSubType === "burn" ? "mode-btn active" : "mode-btn"}
                onClick={() => {
                  triggerHaptic("select");
                  setPsychicSubType("burn");
                }}
              >
                🔥 Burn Soul (Reveal Role)
              </button>
            </div>
          )}

          {/* Target List */}
          <div className="target-list target-list-grid">
            {eligibleTargets.length === 0 ? (
              <div className="no-targets">
                {isDeadTarget ? "No deceased players to target right now." : "No eligible targets available."}
              </div>
            ) : (
              eligibleTargets.map((target, idx) => (
                <button
                  key={target.id}
                  type="button"
                  className={
                    selectedTarget === target.id
                      ? "target-option selected"
                      : "target-option"
                  }
                  onClick={() => {
                    triggerHaptic("select");
                    setSelectedTarget(target.id);
                    setActionAbstained(false);
                  }}
                >
                  <span className="target-option-main">
                    {idx < 9 && <kbd className="target-hotkey">{idx + 1}</kbd>}
                    <span>{isDeadTarget ? "💀" : "👤"} {target.name}</span>
                  </span>
                  {target.id === player.id && <span className="target-self-tag">Self</span>}
                </button>
              ))
            )}
          </div>

          {/* Necromancer secondary target selection if dead player has active ability */}
          {role.id === "necromancer" && selectedTarget && deadHasActiveAbility && (
            <div className="necro-sub-target">
              <h4>Channel {selectedDeadPlayer?.name}'s {selectedDeadRole?.name} power on:</h4>
              <div className="target-list">
                {alivePlayers.map(target => (
                  <button
                    key={target.id}
                    className={
                      necroSubTargetId === target.id
                        ? "target-option selected"
                        : "target-option"
                    }
                    onClick={() => {
                      triggerHaptic("select");
                      setNecroSubTargetId(target.id);
                    }}
                  >
                    👤 {target.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {canAbstain && (
            <button
              className={
                actionAbstained
                  ? "target-option abstain selected"
                  : "target-option abstain"
              }
              onClick={selectAbstain}
            >
              💤 {abstainLabels[role.action.type]}
            </button>
          )}
        </>
      )}

      {/* Passive Role Note */}
      {!player.hacked && !role.action && (
        <div className="no-elimination">
          🌟 You have no midnight duties. Rest peacefully until dawn.
        </div>
      )}

      <ErrorMessage error={error} />

      <div className="hud-action-dock">
        <div className="hud-selection-summary">
          <span>SELECTION</span>
          <strong>
            {player.hacked
              ? "Blocked (Hacked)"
              : !role.action
              ? "No night action"
              : actionAbstained
              ? "Abstain / Skip"
              : selectedTargetObj
              ? selectedTargetObj.name
              : "Choose a target"}
          </strong>
        </div>
        <button className="game-primary" onClick={onSubmit}>
          Confirm &amp; Hide Screen 🙈
        </button>
      </div>
    </section>
  );
}
