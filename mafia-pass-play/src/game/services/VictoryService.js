/**
 * @file VictoryService.js
 * @description Evaluates win conditions between Town Alliance and Mafia Syndicate.
 */

import { roleRegistry } from "../registry/RoleRegistry.js";

export class VictoryService {
  /**
   * Checks whether either faction has achieved victory.
   * @param {import('../models/Player.js').Player[]|Object[]} players
   * @returns {'town'|'mafia'|null}
   */
  evaluate(players) {
    const alivePlayers = players.filter(p => p.alive);

    const mafiaCount = alivePlayers.filter(p => {
      const role = roleRegistry.get(p.roleId);
      return role?.isMafia() ?? false;
    }).length;

    const townCount = alivePlayers.length - mafiaCount;

    if (mafiaCount === 0) {
      return "town";
    }

    if (mafiaCount >= townCount) {
      return "mafia";
    }

    return null;
  }
}

export const victoryService = new VictoryService();
