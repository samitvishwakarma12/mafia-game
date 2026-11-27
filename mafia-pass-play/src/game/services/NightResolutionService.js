/**
 * @file NightResolutionService.js
 * @description Domain service encapsulating the complete pipeline for night action resolution.
 */

import { Player } from "../models/Player.js";
import { NightAction } from "../models/NightAction.js";
import { roleRegistry } from "../registry/RoleRegistry.js";

export class NightResolutionService {
  /**
   * Resolves a night cycle given the current players and all submitted night actions.
   * @param {Player[]|Object[]} rawPlayers
   * @param {NightAction[]|Object[]} rawActions
   * @returns {Object} Resolution result containing updated players, casualties, reports, and notifications.
   */
  resolve(rawPlayers, rawActions) {
    const players = rawPlayers.map(p => Player.from(p));
    const actions = rawActions.map(a => NightAction.from(a));

    const protectedPlayerIds = new Set();
    const seenPlayers = new Set();
    const hackedPlayerIds = new Set();
    const privateResults = [];
    const notifications = [];
    const spyIntel = [];

    // 1. Initial Validation
    const validActions = actions.filter(action => {
      if (!action?.playerId || seenPlayers.has(action.playerId)) return false;

      const player = players.find(p => p.id === action.playerId);
      if (!player?.alive) return false;

      const role = roleRegistry.get(player.roleId);
      if (!role?.action || role.action.type !== action.type) return false;

      // Allow abstentions
      if (action.isAbstention()) {
        seenPlayers.add(action.playerId);
        return true;
      }

      // Check target eligibility
      const target = players.find(p => p.id === action.targetId);
      if (!target || !role.canTarget(player, target)) return false;

      seenPlayers.add(action.playerId);
      return true;
    });

    // 2. Resolve Hacker cyber-attacks
    validActions
      .filter(a => a.type === "hack" && a.targetId)
      .forEach(a => {
        hackedPlayerIds.add(a.targetId);
        const target = players.find(p => p.id === a.targetId);
        if (target) {
          notifications.push(`💻 Hacker cyber-attacked ${target.name}, disabling their night abilities.`);
        }
      });

    // Filter out actions from players who were hacked tonight
    const activeActions = validActions.filter(a => {
      if (hackedPlayerIds.has(a.playerId)) {
        privateResults.push({
          playerId: a.playerId,
          type: "blocked",
          title: "⚠️ SYSTEM COMPROMISED",
          message: "You were hacked by the Mafia's Hacker! Your night action was completely disabled tonight."
        });
        return false;
      }
      return true;
    });

    // 3. Resolve Judge Perjury
    const perjuryProtectedIds = new Set(
      activeActions
        .filter(a => a.type === "perjury" && a.targetId)
        .map(a => a.targetId)
    );

    // 4. Resolve Doctor Protection
    activeActions
      .filter(a => a.type === "protect" && a.targetId)
      .forEach(a => protectedPlayerIds.add(a.targetId));

    // 5. Resolve Nurse Protection & Doctor synergy
    const hasAliveDoctor = players.some(p => p.alive && p.roleId === "doctor");
    let doctorWithNurseShieldId = null;

    activeActions
      .filter(a => a.type === "nurseProtect" && a.targetId)
      .forEach(a => {
        if (!hasAliveDoctor) {
          // Nurse serves as primary protector
          protectedPlayerIds.add(a.targetId);
        } else {
          const target = players.find(p => p.id === a.targetId);
          if (target && target.roleId === "doctor") {
            doctorWithNurseShieldId = target.id;
          }
        }
      });

    // 6. Resolve Psychic Power (Revive vs Soul Burn)
    const revivedPlayerIds = new Set();
    const psychicPlayerIdsUsed = new Set();

    activeActions
      .filter(a => a.type === "psychicPower" && a.targetId)
      .forEach(action => {
        const target = players.find(p => p.id === action.targetId);
        if (!target) return;

        psychicPlayerIdsUsed.add(action.playerId);

        if (action.subType === "burn") {
          const targetRole = roleRegistry.get(target.roleId);
          privateResults.push({
            playerId: action.playerId,
            type: "psychicBurn",
            title: "🔮 PSYCHIC SOUL BURN",
            targetName: target.name,
            roleName: targetRole?.name ?? "Unknown",
            message: `🔥 Soul Revelation: You channeled ${target.name}'s spirit. In life, they were the ${targetRole?.name ?? "Unknown"}.`
          });
          notifications.push(`🔥 The Psychic burned the soul of ${target.name} to reveal their identity.`);
        } else {
          revivedPlayerIds.add(target.id);
          notifications.push(`✨ Miraculous Resurrection! ${target.name} was brought back from the dead by the Psychic!`);
        }
      });

    // 7. Resolve Police Investigation
    activeActions
      .filter(a => a.type === "investigate" && a.targetId)
      .forEach(a => {
        const target = players.find(p => p.id === a.targetId);
        if (target) {
          const targetRole = roleRegistry.get(target.roleId);
          const isMafia = targetRole?.isMafia() ?? false;
          privateResults.push({
            playerId: a.playerId,
            type: "policeInvestigation",
            title: "🔍 POLICE INVESTIGATION",
            targetName: target.name,
            isMafia,
            message: isMafia
              ? `⚠️ GUILTY: ${target.name} belongs to the Mafia syndicate!`
              : `✅ INNOCENT: ${target.name} does NOT belong to the Mafia.`
          });
        }
      });

    // 8. Resolve Spy Recon
    activeActions
      .filter(a => a.type === "spyInvestigate" && a.targetId)
      .forEach(a => {
        const target = players.find(p => p.id === a.targetId);
        if (target) {
          const targetRole = roleRegistry.get(target.roleId);
          const roleName = targetRole?.name ?? "Unknown";
          const team = targetRole?.team ?? "town";

          spyIntel.push({
            targetName: target.name,
            roleName,
            roleId: target.roleId,
            team
          });

          privateResults.push({
            playerId: a.playerId,
            type: "spyReport",
            title: "🕶️ SPY INFILTRATION REPORT",
            targetName: target.name,
            roleName,
            message: `🎯 Target Identified: ${target.name} is a ${roleName} (${team.toUpperCase()}). Intel is shared with the Mafia.`
          });
        }
      });

    // 9. Resolve Detective Tracking
    activeActions
      .filter(a => a.type === "track" && a.targetId)
      .forEach(detAction => {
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
            title: "🕵️ DETECTIVE STAKEOUT",
            targetName: watchedTarget.name,
            visitors,
            message: visitors.length > 0
              ? `🕵️ Stakeout Report: You saw [${visitors.join(", ")}] visit or target ${watchedTarget.name} tonight.`
              : `🕵️ Stakeout Report: No one visited or targeted ${watchedTarget.name} tonight.`
          });
        }
      });

    // 10. Resolve Necromancer channeling
    const necromancerAttacks = [];
    activeActions
      .filter(a => a.type === "necromance" && a.targetId)
      .forEach(a => {
        const deadTarget = players.find(p => p.id === a.targetId);
        if (!deadTarget) return;

        const deadRole = roleRegistry.get(deadTarget.roleId);
        if (deadRole?.id === "mafia" || deadRole?.id === "vigilante") {
          if (a.subTargetId) {
            necromancerAttacks.push({ targetId: a.subTargetId, source: "necromancer" });
          }
        } else if (deadRole?.id === "doctor" && a.subTargetId) {
          protectedPlayerIds.add(a.subTargetId);
        } else if (deadRole?.id === "police" && a.subTargetId) {
          const sub = players.find(p => p.id === a.subTargetId);
          if (sub) {
            const isMafia = roleRegistry.get(sub.roleId)?.isMafia() ?? false;
            privateResults.push({
              playerId: a.playerId,
              type: "necroIntel",
              title: "💀 NECROMANCER VISION",
              message: `💀 Necromancer Vision: ${sub.name} is ${isMafia ? "MAFIA" : "NOT Mafia"}.`
            });
          }
        }
      });

    // 11. Compile lethal attacks
    const mafiaActions = activeActions.filter(a => a.type === "mafiaVote");
    const mafiaAttackPlurality = this._calculatePlurality(mafiaActions);
    const mafiaAttackTargetId = mafiaAttackPlurality.winner;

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

    necromancerAttacks.forEach(a => attacks.push(a));

    // 12. Execute Attacks against Defenses & Sacrifices
    const eliminatedIds = new Set();
    const savedPlayerNames = [];
    const soldierShieldsBroken = new Set();

    attacks.forEach(attack => {
      let targetId = attack.targetId;
      const initialTarget = players.find(p => p.id === targetId);
      if (!initialTarget || !initialTarget.alive) return;

      // Best Friends mutual sacrifice
      if (initialTarget.roleId === "best_friends" && initialTarget.partnerId) {
        const partner = players.find(p => p.id === initialTarget.partnerId);
        if (partner && partner.alive) {
          notifications.push(`🤝 Sacrificial Bond: ${initialTarget.name} was targeted, but their best friend ${partner.name} sacrificed themselves instead!`);
          targetId = partner.id;
        }
      }

      const finalTarget = players.find(p => p.id === targetId);
      if (!finalTarget || !finalTarget.alive) return;

      // Doctor/Nurse standard protection
      if (protectedPlayerIds.has(targetId)) {
        savedPlayerNames.push(finalTarget.name);
        return;
      }

      // Nurse 50% backup on Doctor
      if (targetId === doctorWithNurseShieldId && Math.random() < 0.5) {
        savedPlayerNames.push(finalTarget.name);
        notifications.push(`💉 The Nurse intervened just in time to save Doctor ${finalTarget.name}!`);
        return;
      }

      // Soldier body armor 1-time defense
      if (finalTarget.roleId === "soldier" && !finalTarget.shieldUsed && !soldierShieldsBroken.has(targetId)) {
        soldierShieldsBroken.add(targetId);
        savedPlayerNames.push(finalTarget.name);
        notifications.push(`🛡️ Soldier ${finalTarget.name}'s tactical armor absorbed the lethal attack! Shield is now broken.`);
        return;
      }

      // Attack succeeds
      eliminatedIds.add(targetId);
    });

    // 13. Produce updated Player instances
    const updatedPlayers = players.map(player => {
      const cloned = player.clone();

      if (revivedPlayerIds.has(cloned.id)) {
        cloned.revive();
      } else if (eliminatedIds.has(cloned.id)) {
        cloned.eliminate();
      }

      if (soldierShieldsBroken.has(cloned.id)) {
        cloned.breakShield();
      }

      if (psychicPlayerIdsUsed.has(cloned.id)) {
        cloned.consumePsychicPower();
      }

      if (vigilantePlayersUsed.has(cloned.id)) {
        cloned.consumeVigilanteShot();
      }

      cloned.setHacked(hackedPlayerIds.has(cloned.id));
      cloned.setPerjuryProtected(perjuryProtectedIds.has(cloned.id));

      return cloned;
    });

    const eliminated = updatedPlayers.filter(p => eliminatedIds.has(p.id));

    // 14. Determine narrative outcome
    let outcome = "peaceful";
    if (eliminated.length > 0) {
      outcome = "eliminated";
    } else if (savedPlayerNames.length > 0) {
      outcome = "protected";
    } else if (mafiaActions.length > 0 && mafiaActions.every(a => a.isAbstention())) {
      outcome = "mafia-abstained";
    } else if (mafiaAttackPlurality.tied) {
      outcome = "mafia-tied";
    }

    return {
      players: updatedPlayers.map(p => p.toPlainObject()),
      eliminated: eliminated.map(p => p.toPlainObject()),
      privateResults,
      attackTarget: mafiaAttackTargetId ? players.find(p => p.id === mafiaAttackTargetId)?.toPlainObject() ?? null : null,
      savedPlayerName: savedPlayerNames.length > 0 ? savedPlayerNames.join(", ") : null,
      protectedPlayerIds: Array.from(protectedPlayerIds),
      perjuryProtectedIds: Array.from(perjuryProtectedIds),
      notifications,
      spyIntel,
      outcome
    };
  }

  _calculatePlurality(actions) {
    const counts = {};
    actions.forEach(a => {
      if (!a.targetId) return;
      counts[a.targetId] = (counts[a.targetId] || 0) + 1;
    });

    const entries = Object.entries(counts);
    if (entries.length === 0) return { winner: null, tied: false };

    const highest = Math.max(...entries.map(([, count]) => count));
    const winners = entries.filter(([, count]) => count === highest);

    if (winners.length !== 1) {
      return { winner: null, tied: true };
    }

    return { winner: winners[0][0], tied: false };
  }
}

export const nightResolutionService = new NightResolutionService();
