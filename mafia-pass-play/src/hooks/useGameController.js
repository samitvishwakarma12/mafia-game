/**
 * @file useGameController.js
 * @description React Controller hook connecting the OOP GameEngine to UI state and player turns.
 */

import { useEffect, useState } from "react";
import { roleRegistry } from "../game/registry/RoleRegistry";
import { gameEngine } from "../game/engine/GameEngine";
import { triggerHaptic } from "../utils/haptics";

/**
 * Controller hook managing the full round lifecycle:
 * Night Handoff -> Night Action -> Private Result -> Night Summary ->
 * Discussion -> Vote Handoff -> Secret Ballot -> Vote Summary -> Game Over.
 *
 * @param {Object[]} initialPlayers - Roster of initialized Player objects
 */
export function useGameController(initialPlayers) {
  const [phase, setPhase] = useState("action-handoff");
  const [players, setPlayers] = useState(initialPlayers ?? []);
  const [round, setRound] = useState(1);

  // Night actions
  const [turnIndex, setTurnIndex] = useState(0);
  const [actions, setActions] = useState([]);
  const [selectedTarget, setSelectedTarget] = useState("");
  const [actionAbstained, setActionAbstained] = useState(false);

  // Sub-actions for special roles
  const [psychicSubType, setPsychicSubType] = useState("revive"); // 'revive' | 'burn'
  const [necroSubTargetId, setNecroSubTargetId] = useState("");

  // Persistent team intel & tracking across rounds
  const [knownSpyIntel, setKnownSpyIntel] = useState([]);
  const [detectiveReports, setDetectiveReports] = useState({}); // { [playerId]: report }
  const [dayHackedTargetId, setDayHackedTargetId] = useState(null);

  // Night results and private results
  const [nightResult, setNightResult] = useState(null);
  const [chronicle, setChronicle] = useState([]);
  const [privateResults, setPrivateResults] = useState([]);
  const [privateIndex, setPrivateIndex] = useState(0);

  // Discussion timer
  const [timeLeft, setTimeLeft] = useState(90);
  const [timerActive, setTimerActive] = useState(false);

  // Voting
  const [voteIndex, setVoteIndex] = useState(0);
  const [votes, setVotes] = useState([]);
  const [voteResult, setVoteResult] = useState(null);

  // Game result and validation
  const [winner, setWinner] = useState(null);
  const [error, setError] = useState("");

  // Derived game data
  const alivePlayers = gameEngine.getAlivePlayers(players);

  const safeTurnIndex = Math.min(
    turnIndex,
    Math.max(0, alivePlayers.length - 1)
  );

  const currentActionPlayer = alivePlayers[safeTurnIndex];

  const currentRole = currentActionPlayer
    ? roleRegistry.get(currentActionPlayer.roleId)
    : null;

  const safeVoteIndex = Math.min(
    voteIndex,
    Math.max(0, alivePlayers.length - 1)
  );

  const currentVoter = alivePlayers[safeVoteIndex];
  const currentPrivateResult = privateResults[privateIndex];

  const eligibleTargets = currentActionPlayer
    ? gameEngine.getEligibleTargets(currentActionPlayer, players)
    : [];

  // Discussion timer
  useEffect(() => {
    let interval = null;

    if (phase === "discussion" && timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          const next = prev - 1;
          if (next > 0 && next <= 5) {
            triggerHaptic("tick");
          } else if (next === 0) {
            triggerHaptic("warning");
          }
          return next;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
    }

    return () => clearInterval(interval);
  }, [phase, timerActive, timeLeft]);

  // Check whether either team has won
  const checkWinner = (updatedPlayers) => {
    const result = gameEngine.getWinner(updatedPlayers);

    if (result) {
      triggerHaptic("victory");
      setWinner(result);
      setPhase("game-over");
      return true;
    }

    return false;
  };

  // Reveal the current player's secret night screen
  const revealAction = () => {
    triggerHaptic("reveal");
    setSelectedTarget("");
    setActionAbstained(false);
    setPsychicSubType("revive");
    setNecroSubTargetId("");
    setError("");
    setPhase("action");
  };

  // Resolve all submitted night actions
  const finishNight = (submittedActions) => {
    // If Hacker used day ability, ensure it is represented
    const finalActions = [...submittedActions];
    if (dayHackedTargetId) {
      const hackerPlayer = players.find(p => p.alive && p.roleId === "hacker");
      if (hackerPlayer && !finalActions.some(a => a.playerId === hackerPlayer.id && a.type === "hack")) {
        finalActions.push({
          playerId: hackerPlayer.id,
          type: "hack",
          targetId: dayHackedTargetId
        });
      }
    }

    const result = gameEngine.resolveNight(players, finalActions);

    setPlayers(result.players);
    setNightResult(result);
    setDayHackedTargetId(null); // Reset day hack for next day

    // Save spy intel
    if (result.spyIntel?.length > 0) {
      setKnownSpyIntel(prev => [...prev, ...result.spyIntel]);
    }

    // Save detective reports for next round's action screen
    const detReport = result.privateResults.find(r => r.type === "detectiveReport");
    if (detReport) {
      setDetectiveReports(prev => ({
        ...prev,
        [detReport.playerId]: detReport.message
      }));
    }

    setPrivateResults([]);
    setPrivateIndex(0);

    const nightEntries = [];
    if (result.eliminated?.length > 0) {
      result.eliminated.forEach((p) => {
        nightEntries.push({
          round,
          phase: "night",
          kind: "elimination",
          text: `${p.name} was eliminated during the night.`
        });
      });
    } else {
      nightEntries.push({
        round,
        phase: "night",
        kind: "safe",
        text: "No one was eliminated during the night."
      });
    }
    if (result.savedPlayerName) {
      nightEntries.push({
        round,
        phase: "night",
        kind: "save",
        text: `${result.savedPlayerName} was protected and survived an attack.`
      });
    }
    setChronicle((prev) => [...nightEntries, ...prev]);

    triggerHaptic(result.eliminated?.length > 0 ? "elimination" : "confirm");
    setPhase("night-summary");
  };

  // Submit a player's night action
  const submitAction = () => {
    if (!currentActionPlayer || !currentRole) return;

    // If player is hacked, show notification and proceed
    if (currentActionPlayer.hacked) {
      triggerHaptic("warning");
      setPrivateResults([
        {
          playerId: currentActionPlayer.id,
          title: "⚠️ ACTION BLOCKED",
          message: "You were hacked. Your night ability was disabled tonight."
        }
      ]);
      setPrivateIndex(0);
      setPhase("private-result");
      return;
    }

    const actionType = currentRole.action?.type ?? "none";

    // All active roles can choose to abstain/skip
    const canAbstain = Boolean(currentRole.action);

    if (
      currentRole.action &&
      !selectedTarget &&
      (!canAbstain || !actionAbstained)
    ) {
      triggerHaptic("error");
      setError("⚠️ Select a target or choose to abstain / skip tonight.");
      return;
    }

    if (
      selectedTarget &&
      !eligibleTargets.some(target => target.id === selectedTarget)
    ) {
      triggerHaptic("error");
      setError("🚫 That player is not an eligible target.");
      return;
    }

    triggerHaptic("confirm");

    const action = {
      playerId: currentActionPlayer.id,
      type: actionType,
      targetId: selectedTarget || null,
      subType: currentRole.id === "psychic" ? psychicSubType : undefined,
      subTargetId: currentRole.id === "necromancer" ? necroSubTargetId : undefined
    };

    setActions(prev => {
      const updated = [...prev, action];

      // Immediate private feedback for investigative / psychic roles
      let immediateResult = null;

      if (action.type === "investigate" && action.targetId) {
        const target = players.find(p => p.id === action.targetId);
        if (target) {
          const targetRole = roleRegistry.get(target.roleId);
          immediateResult = {
            playerId: currentActionPlayer.id,
            title: "🔍 POLICE INVESTIGATION",
            targetName: target.name,
            isMafia: targetRole?.team === "mafia",
            message: targetRole?.team === "mafia"
              ? `⚠️ MAFIA: ${target.name} is on the Mafia team.`
              : `✅ NOT MAFIA: ${target.name} is not on the Mafia team.`
          };
        }
      } else if (action.type === "spyInvestigate" && action.targetId) {
        const target = players.find(p => p.id === action.targetId);
        if (target) {
          const targetRole = roleRegistry.get(target.roleId);
          immediateResult = {
            playerId: currentActionPlayer.id,
            title: "🕶️ SPY REPORT",
            targetName: target.name,
            roleName: targetRole?.name ?? "Unknown",
            message: `${target.name} is ${targetRole?.name ?? "Unknown"} (${targetRole?.team?.toUpperCase()}). Shared with the Mafia team.`
          };
        }
      } else if (action.type === "psychicPower" && action.targetId && psychicSubType === "burn") {
        const target = players.find(p => p.id === action.targetId);
        if (target) {
          const targetRole = roleRegistry.get(target.roleId);
          immediateResult = {
            playerId: currentActionPlayer.id,
            title: "🔮 PSYCHIC ROLE REVEAL",
            targetName: target.name,
            roleName: targetRole?.name ?? "Unknown",
            message: `${target.name}'s role was ${targetRole?.name ?? "Unknown"}.`
          };
        }
      }

      if (immediateResult) {
        setPrivateResults([immediateResult]);
        setPrivateIndex(0);
        setPhase("private-result");
      } else if (safeTurnIndex + 1 < alivePlayers.length) {
        setTurnIndex(safeTurnIndex + 1);
        setPhase("action-handoff");
      } else {
        finishNight(updated);
      }

      return updated;
    });

    setError("");
  };

  // Close the private result screen and proceed
  const finishPrivateResult = () => {
    setPrivateResults([]);
    setPrivateIndex(0);

    if (safeTurnIndex + 1 < alivePlayers.length) {
      setTurnIndex(safeTurnIndex + 1);
      setPhase("action-handoff");
    } else {
      finishNight(actions);
    }
  };

  // Begin the daytime discussion phase
  const startDiscussionPhase = () => {
    if (checkWinner(players)) return;

    setTimeLeft(90);
    setTimerActive(true);
    setPhase("discussion");
  };

  // Begin voting
  const beginVoting = () => {
    setTimerActive(false);
    setVoteIndex(0);
    setVotes([]);
    setSelectedTarget("");
    setError("");
    setPhase("vote-handoff");
  };

  // Reveal the current voter's ballot
  const revealVote = () => {
    triggerHaptic("reveal");
    setSelectedTarget("");
    setError("");
    setPhase("vote");
  };

  // Resolve all submitted votes
  const finishVoting = (submittedVotes) => {
    const result = gameEngine.resolveVoting(players, submittedVotes);

    setPlayers(result.players);
    setVoteResult(result);

    const voteEntry = result.eliminated
      ? {
          round,
          phase: "day",
          kind: "elimination",
          text: `${result.eliminated.name} was eliminated by town vote.`
        }
      : result.specialImmunity
      ? {
          round,
          phase: "day",
          kind: "save",
          text: result.specialImmunity.message
        }
      : {
          round,
          phase: "day",
          kind: "tie",
          text: "Town vote ended in a tie. No one was eliminated."
        };
    setChronicle((prev) => [voteEntry, ...prev]);

    const gameWinner = gameEngine.getWinner(result.players);

    if (gameWinner) {
      triggerHaptic("victory");
      setWinner(gameWinner);
      setPhase("game-over");
      return;
    }

    triggerHaptic(result.eliminated ? "elimination" : "warning");
    setPhase("vote-summary");
  };

  // Submit a player's vote
  const submitVote = () => {
    if (!currentVoter) return;
    triggerHaptic("confirm");

    const vote = {
      playerId: currentVoter.id,
      targetId: selectedTarget || null
    };

    setVotes(prev => {
      const updated = [...prev, vote];

      if (safeVoteIndex + 1 < alivePlayers.length) {
        setVoteIndex(safeVoteIndex + 1);
        setPhase("vote-handoff");
      } else {
        finishVoting(updated);
      }

      return updated;
    });

    setError("");
  };

  // Start the next round
  const nextRound = () => {
    if (checkWinner(players)) return;

    setRound(roundNumber => roundNumber + 1);

    setTurnIndex(0);
    setActions([]);
    setNightResult(null);
    setPrivateResults([]);
    setPrivateIndex(0);

    setVoteIndex(0);
    setVotes([]);
    setVoteResult(null);

    setSelectedTarget("");
    setActionAbstained(false);
    setPsychicSubType("revive");
    setNecroSubTargetId("");
    setError("");

    setPhase("action-handoff");
  };

  // Hacker daytime action
  const hackPlayerInDaytime = (targetId) => {
    setDayHackedTargetId(targetId);
  };

  // Discussion timer controls
  const toggleTimer = () => {
    setTimerActive(active => !active);
  };

  const addTimerTime = () => {
    setTimeLeft(previous => previous + 30);
  };

  return {
    phase,
    players,
    round,
    alivePlayers,

    safeTurnIndex,
    currentActionPlayer,
    currentRole,
    eligibleTargets,

    safeVoteIndex,
    currentVoter,

    currentPrivateResult,

    selectedTarget,
    setSelectedTarget,
    actionAbstained,
    setActionAbstained,

    psychicSubType,
    setPsychicSubType,
    necroSubTargetId,
    setNecroSubTargetId,

    knownSpyIntel,
    detectiveReports,
    dayHackedTargetId,
    hackPlayerInDaytime,

    nightResult,
    chronicle,
    timeLeft,
    timerActive,
    voteResult,
    winner,
    error,

    revealAction,
    submitAction,
    finishPrivateResult,
    startDiscussionPhase,

    beginVoting,
    revealVote,
    submitVote,

    nextRound,

    toggleTimer,
    addTimerTime
  };
}
