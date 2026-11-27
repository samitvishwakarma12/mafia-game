/**
 * @file RoleDistributionService.js
 * @description Domain service handling balanced automatic and customizable manual role distribution.
 */

import { Player } from "../models/Player.js";
import { roleRegistry } from "../registry/RoleRegistry.js";

function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export class RoleDistributionService {
  /**
   * Generates a balanced list of roles based on total player count.
   * @param {number} playerCount
   * @returns {string[]} Shuffled role IDs
   */
  distributeAutomatic(playerCount) {
    if (playerCount < 4) {
      throw new Error("A minimum of 4 players is required.");
    }

    const mafiaCount = Math.max(1, Math.floor(playerCount / 4));
    const mafiaSpecialPool = ["spy", "hacker", "necromancer"];
    const selectedMafiaRoles = ["mafia"];

    for (let i = 1; i < mafiaCount; i++) {
      if (i <= mafiaSpecialPool.length) {
        selectedMafiaRoles.push(mafiaSpecialPool[i - 1]);
      } else {
        selectedMafiaRoles.push("mafia");
      }
    }

    const roleList = [...selectedMafiaRoles, "doctor", "police"];

    const townPool = [
      "soldier",
      "elder",
      "detective",
      "vigilante",
      "judge",
      "nurse",
      "psychic",
      "politician"
    ];

    let remainingSlots = playerCount - roleList.length;

    // In larger games (8+ players), add a pair of Best Friends if room permits
    if (remainingSlots >= 4 && playerCount >= 8) {
      roleList.push("best_friends", "best_friends");
      remainingSlots -= 2;
    }

    const shuffledTownPool = shuffle(townPool);
    while (remainingSlots > 2 && shuffledTownPool.length > 0) {
      roleList.push(shuffledTownPool.pop());
      remainingSlots--;
    }

    roleList.push(...Array(remainingSlots).fill("villager"));

    return shuffle(roleList);
  }

  /**
   * Generates a role list matching user-configured min and max limits.
   * @param {number} playerCount
   * @param {Record<string, { min: number, max: number }>} roleLimits
   * @returns {string[]} Shuffled role IDs
   */
  distributeManual(playerCount, roleLimits) {
    const allRoles = roleRegistry.getAll();
    const counts = {};
    let assigned = 0;

    for (const role of allRoles) {
      const limits = roleLimits[role.id] ?? { min: 0, max: 0 };
      const { min = 0, max = 0 } = limits;

      if (
        !Number.isInteger(min) ||
        !Number.isInteger(max) ||
        min < 0 ||
        max < min ||
        max > playerCount
      ) {
        throw new Error(`Invalid limits configured for ${role.name}.`);
      }

      counts[role.id] = min;
      assigned += min;
    }

    const totalMafiaMin = allRoles
      .filter(r => r.isMafia())
      .reduce((sum, r) => sum + (counts[r.id] || 0), 0);

    if (totalMafiaMin < 1 && (!roleLimits.mafia || roleLimits.mafia.max < 1)) {
      throw new Error("At least one Mafia member is required.");
    }

    if (assigned > playerCount) {
      throw new Error("The minimum role counts exceed the player count.");
    }

    const maximumCapacity = allRoles.reduce(
      (sum, role) => sum + (roleLimits[role.id]?.max ?? 0),
      0
    );

    if (maximumCapacity < playerCount) {
      throw new Error("The maximum role counts cannot accommodate all players.");
    }

    while (assigned < playerCount) {
      const availableRoles = allRoles
        .map(r => r.id)
        .filter(id => (counts[id] || 0) < (roleLimits[id]?.max ?? 0));

      if (availableRoles.length === 0) {
        throw new Error("Unable to fill all player positions with current limits.");
      }

      const selectedId = availableRoles[Math.floor(Math.random() * availableRoles.length)];
      counts[selectedId] = (counts[selectedId] || 0) + 1;
      assigned++;
    }

    const roleList = Object.entries(counts).flatMap(
      ([roleId, count]) => Array(count).fill(roleId)
    );

    return shuffle(roleList);
  }

  /**
   * Instantiates Player models from names and assigns them roles.
   * @param {string[]} names - Player names
   * @param {'automatic'|'manual'} assignmentMode
   * @param {Record<string, { min: number, max: number }>} roleLimits
   * @returns {Player[]}
   */
  createPlayers(names, assignmentMode, roleLimits) {
    const roleList = assignmentMode === "manual"
      ? this.distributeManual(names.length, roleLimits)
      : this.distributeAutomatic(names.length);

    const players = names.map((name, index) => new Player({
      id: `player-${index + 1}`,
      name,
      roleId: roleList[index],
      alive: true
    }));

    // Pair Best Friends together
    const bestFriends = players.filter(p => p.roleId === "best_friends");
    for (let i = 0; i < bestFriends.length - 1; i += 2) {
      const p1 = bestFriends[i];
      const p2 = bestFriends[i + 1];
      p1.setPartner(p2.id);
      p2.setPartner(p1.id);
    }

    return players;
  }
}

export const roleDistributionService = new RoleDistributionService();
