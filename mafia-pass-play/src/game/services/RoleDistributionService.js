/**
 * @file RoleDistributionService.js
 * @description Domain service handling balanced automatic role distribution.
 */

import { Player } from "../models/Player.js";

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
   * Assigns up to 33% (rounded up) Mafia roles, capped so Town always
   * starts with a strict majority.
   *
   * @param {number} playerCount
   * @returns {string[]} Shuffled role IDs
   */
  distributeAutomatic(playerCount) {
    if (playerCount < 4) {
      throw new Error("A minimum of 4 players is required.");
    }

    // 33% rounded up, capped below half so Mafia does not win at start
    const mafiaCount = Math.min(
      Math.floor((playerCount - 1) / 2),
      Math.max(1, Math.ceil(playerCount * 0.33))
    );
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
   * Instantiates Player models from names and assigns them balanced roles.
   * @param {string[]} names - Player names
   * @returns {Player[]}
   */
  createPlayers(names) {
    const roleList = this.distributeAutomatic(names.length);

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
