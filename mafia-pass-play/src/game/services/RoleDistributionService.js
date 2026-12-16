/**
 * @file RoleDistributionService.js
 * @description Domain service handling balanced automatic and profile-preferred role distribution.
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

const REPEATABLE_ROLES = new Set(["villager", "mafia"]);

export class RoleDistributionService {
  /**
   * Computes balanced category counts ("mafia", "police", "civilian") for N players.
   * @param {number} playerCount
   * @returns {string[]} Shuffled category assignments of length playerCount
   */
  distributeCategories(playerCount) {
    if (playerCount < 4) {
      throw new Error("A minimum of 4 players is required.");
    }

    const mafiaCount = Math.min(
      Math.floor((playerCount - 1) / 2),
      Math.max(1, Math.ceil(playerCount * 0.33))
    );

    const desiredPolice = playerCount >= 11 ? 3 : playerCount >= 7 ? 2 : 1;
    const policeCount = Math.min(desiredPolice, Math.max(1, playerCount - mafiaCount - 2));
    const civilianCount = Math.max(1, playerCount - mafiaCount - policeCount);

    const categories = [
      ...Array(mafiaCount).fill("mafia"),
      ...Array(policeCount).fill("police"),
      ...Array(civilianCount).fill("civilian")
    ];

    return shuffle(categories);
  }

  /**
   * Picks a specific role ID within `category`, honoring `preferredIds` when available.
   * Falls back to random available role in `category`, then repeatable base role.
   */
  pickRoleForCategory(category, preferredIds, usedUniqueRoles) {
    const categoryRoles = roleRegistry.getByCategory(category).map((r) => r.id);
    const fallbackRole = category === "mafia" ? "mafia" : category === "police" ? "police" : "villager";

    const isAvailable = (roleId) =>
      categoryRoles.includes(roleId) &&
      (REPEATABLE_ROLES.has(roleId) || !usedUniqueRoles.has(roleId));

    // 1. Try profile's preferred roles in this category
    if (Array.isArray(preferredIds) && preferredIds.length > 0) {
      const availablePreferred = shuffle(preferredIds).filter(isAvailable);
      if (availablePreferred.length > 0) {
        const chosen = availablePreferred[0];
        if (!REPEATABLE_ROLES.has(chosen)) usedUniqueRoles.add(chosen);
        return chosen;
      }
    }

    // 2. Otherwise pick randomly from available roles in this category
    const availablePool = shuffle(categoryRoles).filter(isAvailable);
    if (availablePool.length > 0) {
      // Prefer non-repeatable special roles first if available, or random mix
      const chosen = availablePool[0];
      if (!REPEATABLE_ROLES.has(chosen)) usedUniqueRoles.add(chosen);
      return chosen;
    }

    // 3. Repeatable fallback
    return fallbackRole;
  }

  /**
   * Legacy helper: generates a balanced list of roles based on total player count.
   * @param {number} playerCount
   * @returns {string[]} Shuffled role IDs
   */
  distributeAutomatic(playerCount) {
    const categories = this.distributeCategories(playerCount);
    const usedUniqueRoles = new Set();
    return categories.map((category) =>
      this.pickRoleForCategory(category, [], usedUniqueRoles)
    );
  }

  /**
   * Instantiates Player models from participant entries (profile-backed or guest)
   * using two-step distribution:
   *   1. Assign each player a role type (civilian, police, or mafia).
   *   2. Assign a role within that type from their profile preferences (or randomly for guests).
   *
   * @param {Array<string | { name: string, profileId?: string|null, preferredRoles?: Object }>} participants
   * @returns {Player[]}
   */
  createPlayers(participants) {
    if (!Array.isArray(participants) || participants.length < 4) {
      throw new Error("A minimum of 4 players is required.");
    }

    const normalized = participants.map((entry) =>
      typeof entry === "string"
        ? { name: entry, profileId: null, preferredRoles: null }
        : entry
    );

    // Step 1: Assign each player a balanced role category
    const categories = this.distributeCategories(normalized.length);

    // Step 2: Assign specific roles, prioritizing players with profile preferences
    const indexed = normalized.map((p, idx) => ({
      ...p,
      originalIndex: idx,
      category: categories[idx]
    }));

    // Assign profile-backed players first within shuffled order so their preferences are honored fairly
    const profileFirstOrder = [
      ...shuffle(indexed.filter((p) => Boolean(p.preferredRoles))),
      ...shuffle(indexed.filter((p) => !p.preferredRoles))
    ];

    const usedUniqueRoles = new Set();
    const assignedRoleByIndex = new Array(normalized.length);

    for (const participant of profileFirstOrder) {
      const preferredForCategory =
        participant.preferredRoles?.[participant.category] ?? [];
      const chosenRole = this.pickRoleForCategory(
        participant.category,
        preferredForCategory,
        usedUniqueRoles
      );
      assignedRoleByIndex[participant.originalIndex] = chosenRole;
    }

    const players = normalized.map(
      (participant, index) =>
        new Player({
          id: `player-${index + 1}`,
          name: participant.name,
          roleId: assignedRoleByIndex[index],
          alive: true
        })
    );

    // Pair Best Friends together if 2+ players received it
    const bestFriends = players.filter((p) => p.roleId === "best_friends");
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
