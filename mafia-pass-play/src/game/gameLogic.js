import { getRole } from "./roles.js";

export function getAlivePlayers(players) {
  return players.filter(player => player.alive);
}

export function getDeadPlayers(players) {
  return players.filter(player => !player.alive);
}

export function getEligibleTargets(player, players) {
  // If player was hacked by the Hacker, they cannot take any night action
  if (player.hacked) return [];

  const role = getRole(player.roleId);
  if (!role?.action) return [];

  // 1-shot checks
  if (role.id === "vigilante" && player.vigilanteShotUsed) return [];
  if (role.id === "psychic" && player.psychicPowerUsed) return [];

  // Target dead players for psychic or necromancer
  if (role.targetRule === "dead") {
    return getDeadPlayers(players);
  }

  return getAlivePlayers(players).filter(target => {
    // Cannot target self unless allowSelf is true
    if (target.id === player.id && !role.allowSelf && role.id !== "mafia") {
      return false;
    }

    switch (role.targetRule) {
      case "nonMafia":
        // Mafia can target anyone including themselves if they choose
        return true;

      case "alive":
        return true;

      default:
        return false;
    }
  });
}

function getPluralityTarget(votes) {
  const counts = {};

  votes.forEach(vote => {
    if (!vote.targetId) return;
    counts[vote.targetId] = (counts[vote.targetId] || 0) + 1;
  });

  const entries = Object.entries(counts);
  if (entries.length === 0) return { winner: null, tied: false, counts, topCandidates: [] };

  const highest = Math.max(...entries.map(([, count]) => count));
  const winners = entries.filter(([, count]) => count === highest);

  if (winners.length !== 1) {
    return {
      winner: null,
      tied: true,
      counts,
      topCandidates: winners.map(([id]) => id)
    };
  }

  return { winner: winners[0][0], tied: false, counts, topCandidates: [winners[0][0]] };
}

// ==========================================
// NIGHT RESOLUTION
// ==========================================

export function resolveNight(players, actions) {
  const protectedPlayers = new Set();
  const seenPlayers = new Set();
  const hackedPlayers = new Set();
  const privateResults = [];
  const notifications = [];
  const spyIntel = [];

  // 1. Initial action validation
  const validActions = actions.filter(action => {
    if (!action?.playerId || seenPlayers.has(action.playerId)) {
      return false;
    }

    const player = players.find(p => p.id === action.playerId);
    if (!player?.alive) return false;

    const role = getRole(player.roleId);
    if (!role?.action || role.action.type !== action.type) {
      return false;
    }

    // Allow abstentions
    if (!action.targetId) {
      seenPlayers.add(action.playerId);
      return true;
    }

    const eligible = getEligibleTargets(player, players);
    const isEligible = eligible.some(t => t.id === action.targetId);
    if (!isEligible) return false;

    seenPlayers.add(action.playerId);
    return true;
  });

  // 2. Resolve Hacker actions (blocking target actions tonight)
  const hackActions = validActions.filter(a => a.type === "hack" && a.targetId);
  hackActions.forEach(a => {
    hackedPlayers.add(a.targetId);
    const targetPlayer = players.find(p => p.id === a.targetId);
    if (targetPlayer) {
      notifications.push(`💻 Hacker cyber-attacked ${targetPlayer.name}, blocking their night activity.`);
    }
  });

  // Filter out actions from players who got hacked tonight
  const activeActions = validActions.filter(a => {
    if (hackedPlayers.has(a.playerId)) {
      // Player is blocked!
      privateResults.push({
        playerId: a.playerId,
        type: "blocked",
        message: "⚠️ Your system was hacked! Your night action was completely blocked."
      });
      return false;
    }
    return true;
  });

  // 3. Resolve Judge Perjury (protect from next day lynch)
  const perjuryActions = activeActions.filter(a => a.type === "perjury" && a.targetId);
  const perjuryProtectedIds = new Set(perjuryActions.map(a => a.targetId));

  // 4. Resolve Doctor Protection
  const doctorActions = activeActions.filter(a => a.type === "protect" && a.targetId);
  doctorActions.forEach(a => protectedPlayers.add(a.targetId));

  // 5. Resolve Nurse Protection
  // "if no doctor is avaliable, a nurse can save a person from being targeted.
  //  if a doctor is avaliable, and nurse finds him, an attack on doctor is 50% likely to fail"
  const hasAliveDoctor = players.some(p => p.alive && p.roleId === "doctor");
  let doctorWithNurseShieldId = null;

  const nurseActions = activeActions.filter(a => a.type === "nurseProtect" && a.targetId);
  nurseActions.forEach(a => {
    if (!hasAliveDoctor) {
      // Nurse acts as full doctor
      protectedPlayers.add(a.targetId);
    } else {
      const target = players.find(p => p.id === a.targetId);
      if (target && target.roleId === "doctor") {
        doctorWithNurseShieldId = target.id;
      }
    }
  });

  // 6. Resolve Psychic Power (Revive dead player OR Burn soul for role)
  const psychicActions = activeActions.filter(a => a.type === "psychicPower" && a.targetId);
  const revivedPlayerIds = new Set();
  const psychicPlayerIdsUsed = new Set();

  psychicActions.forEach(action => {
    const target = players.find(p => p.id === action.targetId);
    if (!target) return;

    psychicPlayerIdsUsed.add(action.playerId);

    if (action.subType === "burn") {
      const targetRole = getRole(target.roleId);
      privateResults.push({
        playerId: action.playerId,
        type: "psychicBurn",
        targetName: target.name,
        roleName: targetRole?.name ?? "Unknown",
        message: `🔥 Soul Burn: You channeled ${target.name}'s spirit and discovered they were the ${targetRole?.name ?? "Unknown"}.`
      });
      notifications.push(`🔥 The Psychic burned the soul of ${target.name} to reveal their identity.`);
    } else {
      // Revive
      revivedPlayerIds.add(target.id);
      notifications.push(`✨ Miraculous Resurrection! ${target.name} has been brought back from the dead by the Psychic!`);
    }
  });

  // 7. Resolve Police Investigation
  const policeActions = activeActions.filter(a => a.type === "investigate" && a.targetId);
  policeActions.forEach(a => {
    const target = players.find(p => p.id === a.targetId);
    if (target) {
      const targetRole = getRole(target.roleId);
      privateResults.push({
        playerId: a.playerId,
        type: "policeInvestigation",
        targetName: target.name,
        isMafia: targetRole?.team === "mafia"
      });
    }
  });

  // 8. Resolve Spy Investigation
  // "can find out the role of a player, one target per night.
  //  if the target is mafia, spy's found roles will be visible to all mafia members"
  const spyActions = activeActions.filter(a => a.type === "spyInvestigate" && a.targetId);
  spyActions.forEach(a => {
    const target = players.find(p => p.id === a.targetId);
    if (target) {
      const targetRole = getRole(target.roleId);
      const intelItem = {
        targetName: target.name,
        roleName: targetRole?.name ?? "Unknown",
        roleId: target.roleId,
        team: targetRole?.team ?? "town"
      };

      spyIntel.push(intelItem);

      privateResults.push({
        playerId: a.playerId,
        type: "spyReport",
        targetName: target.name,
        roleName: targetRole?.name ?? "Unknown",
        message: `🕶️ Intel Gathered: ${target.name} is a ${targetRole?.name ?? "Unknown"} (${targetRole?.team?.toUpperCase()}).`
      });
    }
  });

  // 9. Resolve Detective Tracking (see who targeted the watched player tonight)
  const detectiveActions = activeActions.filter(a => a.type === "track" && a.targetId);
  detectiveActions.forEach(detAction => {
    const watchedTarget = players.find(p => p.id === detAction.targetId);
    if (watchedTarget) {
      const visitors = activeActions
        .filter(a => a.playerId !== detAction.playerId && a.targetId === watchedTarget.id)
        .map(a => {
          const visitor = players.find(p => p.id === a.playerId);
          return visitor ? visitor.name : "Someone";
        });

      privateResults.push({
        playerId: detAction.playerId,
        type: "detectiveReport",
        targetName: watchedTarget.name,
        visitors,
        message: visitors.length > 0
          ? `🕵️ Stakeout Report: You saw [${visitors.join(", ")}] visit or target ${watchedTarget.name} tonight.`
          : `🕵️ Stakeout Report: No one visited or targeted ${watchedTarget.name} tonight.`
      });
    }
  });

  // 10. Resolve Necromancer
  // "selects a dead player, and use their ability every night"
  const necromancerActions = activeActions.filter(a => a.type === "necromance" && a.targetId);
  const necromancerAttacks = [];

  necromancerActions.forEach(a => {
    const deadTarget = players.find(p => p.id === a.targetId);
    if (deadTarget) {
      const deadRole = getRole(deadTarget.roleId);
      if (deadRole?.id === "mafia" || deadRole?.id === "vigilante") {
        if (a.subTargetId) {
          necromancerAttacks.push({ targetId: a.subTargetId, fromNecro: true });
        }
      } else if (deadRole?.id === "doctor" && a.subTargetId) {
        protectedPlayers.add(a.subTargetId);
      } else if (deadRole?.id === "police" && a.subTargetId) {
        const sub = players.find(p => p.id === a.subTargetId);
        if (sub) {
          privateResults.push({
            playerId: a.playerId,
            type: "necroIntel",
            message: `💀 Necromancer Vision: ${sub.name} is ${getRole(sub.roleId)?.team === "mafia" ? "MAFIA" : "NOT Mafia"}.`
          });
        }
      }
    }
  });

  // 11. Compile attacks: Mafia votes, Vigilante shots, Necromancer attacks
  const mafiaActions = activeActions.filter(a => a.type === "mafiaVote");
  const mafiaVotes = mafiaActions.filter(a => a.targetId);
  const mafiaPlurality = getPluralityTarget(mafiaActions);
  const mafiaAttackTargetId = mafiaPlurality.winner;

  const vigilanteActions = activeActions.filter(a => a.type === "vigilanteKill" && a.targetId);
  const vigilantePlayersUsed = new Set();

  const attacks = [];
  if (mafiaAttackTargetId) {
    attacks.push({ targetId: mafiaAttackTargetId, source: "mafia" });
  }

  vigilanteActions.forEach(a => {
    attacks.push({ targetId: a.targetId, source: "vigilante" });
    vigilantePlayersUsed.add(a.playerId);
  });

  necromancerAttacks.forEach(a => {
    attacks.push({ targetId: a.targetId, source: "necromancer" });
  });

  // 12. Resolve Attacks against protections, Best Friends sacrifice, and Soldier armor
  const eliminatedIds = new Set();
  const savedPlayerNames = [];
  const soldierShieldsBroken = new Set();

  attacks.forEach(attack => {
    let effectiveTargetId = attack.targetId;
    const initialTarget = players.find(p => p.id === effectiveTargetId);
    if (!initialTarget || !initialTarget.alive) return;

    // Best Friends sacrifice mechanic:
    // "a pair of players, when one is targeted, the other dies instead"
    if (initialTarget.roleId === "best_friends" && initialTarget.partnerId) {
      const partner = players.find(p => p.id === initialTarget.partnerId);
      if (partner && partner.alive) {
        notifications.push(`🤝 Sacrificial Bond: ${initialTarget.name} was targeted, but their best friend ${partner.name} took the hit instead!`);
        effectiveTargetId = partner.id;
      }
    }

    const targetPlayer = players.find(p => p.id === effectiveTargetId);
    if (!targetPlayer || !targetPlayer.alive) return;

    // Check Doctor / Nurse protection
    if (protectedPlayers.has(effectiveTargetId)) {
      savedPlayerNames.push(targetPlayer.name);
      return;
    }

    // Check Nurse 50% backup on Doctor
    if (effectiveTargetId === doctorWithNurseShieldId) {
      if (Math.random() < 0.5) {
        savedPlayerNames.push(targetPlayer.name);
        notifications.push(`💉 The Nurse intervened just in time to save Doctor ${targetPlayer.name}!`);
        return;
      }
    }

    // Check Soldier 1-time armor
    // "soldier(can survive a mafia attack once)"
    if (targetPlayer.roleId === "soldier" && !targetPlayer.shieldUsed && !soldierShieldsBroken.has(targetPlayer.id)) {
      soldierShieldsBroken.add(targetPlayer.id);
      savedPlayerNames.push(targetPlayer.name);
      notifications.push(`🛡️ Soldier ${targetPlayer.name}'s tactical armor absorbed the lethal attack! Their shield is now broken.`);
      return;
    }

    // Attack succeeds: eliminate target
    eliminatedIds.add(effectiveTargetId);
  });

  // 13. Update player states
  const updatedPlayers = players.map(player => {
    let alive = player.alive;

    if (revivedPlayerIds.has(player.id)) {
      alive = true;
    } else if (eliminatedIds.has(player.id)) {
      alive = false;
    }

    return {
      ...player,
      alive,
      shieldUsed: player.shieldUsed || soldierShieldsBroken.has(player.id),
      psychicPowerUsed: player.psychicPowerUsed || psychicPlayerIdsUsed.has(player.id),
      vigilanteShotUsed: player.vigilanteShotUsed || vigilantePlayersUsed.has(player.id),
      hacked: hackedPlayers.has(player.id),
      perjuryProtected: perjuryProtectedIds.has(player.id)
    };
  });

  const eliminated = updatedPlayers.filter(p => eliminatedIds.has(p.id));

  // Determine outcome narrative
  let outcome = "peaceful";
  if (eliminated.length > 0) {
    outcome = "eliminated";
  } else if (savedPlayerNames.length > 0) {
    outcome = "protected";
  } else if (mafiaActions.length > 0 && mafiaVotes.length === 0) {
    outcome = "mafia-abstained";
  } else if (mafiaVotes.length > 0 && mafiaPlurality.tied) {
    outcome = "mafia-tied";
  }

  return {
    players: updatedPlayers,
    eliminated,
    privateResults,
    attackTarget: mafiaAttackTargetId ? players.find(p => p.id === mafiaAttackTargetId) : null,
    savedPlayerName: savedPlayerNames.length > 0 ? savedPlayerNames.join(", ") : null,
    protectedPlayerIds: [...protectedPlayers],
    perjuryProtectedIds: [...perjuryProtectedIds],
    notifications,
    spyIntel,
    outcome
  };
}

// ==========================================
// DAYTIME VOTING RESOLUTION
// ==========================================

export function resolveVoting(players, votes) {
  const seenVoters = new Set();

  const validVotes = votes.filter(vote => {
    if (!vote?.playerId || seenVoters.has(vote.playerId)) {
      return false;
    }

    const voter = players.find(p => p.id === vote.playerId);
    if (!voter?.alive) return false;

    if (!vote.targetId) {
      seenVoters.add(vote.playerId);
      return true;
    }

    const target = players.find(p => p.id === vote.targetId);
    if (!target?.alive || target.id === voter.id) {
      return false;
    }

    seenVoters.add(vote.playerId);
    return true;
  });

  const plurality = getPluralityTarget(validVotes);
  let candidateId = plurality.winner;
  let tieBreakerUsed = false;
  let specialImmunity = null;

  // Elder tie-breaker mechanic:
  // "elder(if a vote ends in a tie, whoever elder voted for is lynched)"
  if (plurality.tied && plurality.topCandidates.length > 1) {
    const aliveElder = players.find(p => p.alive && p.roleId === "elder");
    if (aliveElder) {
      const elderVote = validVotes.find(v => v.playerId === aliveElder.id);
      if (elderVote?.targetId && plurality.topCandidates.includes(elderVote.targetId)) {
        candidateId = elderVote.targetId;
        tieBreakerUsed = true;
      }
    }
  }

  // Check immunity from lynching:
  // 1. Politician: "politician(cannot be lynched)"
  // 2. Judge Perjury: "judge(perjury, can make a player safe from being lynched every voting session)"
  let eliminatedId = candidateId;

  if (candidateId) {
    const candidate = players.find(p => p.id === candidateId);
    if (candidate) {
      if (candidate.roleId === "politician") {
        specialImmunity = {
          type: "politician",
          player: candidate,
          message: `🏛️ Diplomatic Immunity! The town voted to lynch ${candidate.name}, but as a Politician they cannot be lynched!`
        };
        eliminatedId = null;
      } else if (candidate.perjuryProtected) {
        specialImmunity = {
          type: "perjury",
          player: candidate,
          message: `⚖️ Judicial Perjury! The Judge's decree protects ${candidate.name} from being lynched today!`
        };
        eliminatedId = null;
      }
    }
  }

  // Update players: eliminate target, and clear one-day perjury status
  const updatedPlayers = players.map(player => ({
    ...player,
    alive: player.id === eliminatedId ? false : player.alive,
    perjuryProtected: false // Clears for the next cycle
  }));

  const eliminated = updatedPlayers.find(p => p.id === eliminatedId) ?? null;

  return {
    players: updatedPlayers,
    eliminated,
    votes: validVotes,
    tieBreakerUsed,
    specialImmunity
  };
}

// ==========================================
// WIN CONDITIONS
// ==========================================

export function getWinner(players) {
  const alive = getAlivePlayers(players);

  const mafiaCount = alive.filter(
    player => getRole(player.roleId)?.team === "mafia"
  ).length;

  const townCount = alive.length - mafiaCount;

  if (mafiaCount === 0) {
    return "town";
  }

  if (mafiaCount >= townCount) {
    return "mafia";
  }

  return null;
}
