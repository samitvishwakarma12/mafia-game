/**
 * @file GameEngine.js
 * @description Façade class coordinating domain models, services, and rule resolution.
 */

import { Player } from "../models/Player.js";
import { roleRegistry } from "../registry/RoleRegistry.js";
import { nightResolutionService } from "../services/NightResolutionService.js";
import { voteResolutionService } from "../services/VoteResolutionService.js";
import { roleDistributionService } from "../services/RoleDistributionService.js";
import { victoryService } from "../services/VictoryService.js";

export class GameEngine {
  constructor({
    registry = roleRegistry,
    nightResolver = nightResolutionService,
    voteResolver = voteResolutionService,
    distribution = roleDistributionService,
    victory = victoryService
  } = {}) {
    this.registry = registry;
    this.nightResolver = nightResolver;
    this.voteResolver = voteResolver;
    this.distribution = distribution;
    this.victory = victory;
  }

  /**
   * Instantiates player entities and assigns roles according to mode and limits.
   * @param {string[]} names
   * @param {'automatic'|'manual'} mode
   * @param {Record<string, { min: number, max: number }>} roleLimits
   * @returns {Object[]} Plain player objects
   */
  createPlayers(names, mode, roleLimits) {
    const players = this.distribution.createPlayers(names, mode, roleLimits);
    return players.map(p => p.toPlainObject());
  }

  /**
   * Resolves night actions into casualties and intelligence reports.
   * @param {Object[]} players
   * @param {Object[]} actions
   * @returns {Object} Night resolution result
   */
  resolveNight(players, actions) {
    return this.nightResolver.resolve(players, actions);
  }

  /**
   * Resolves daytime voting into majority judgment and potential lynching.
   * @param {Object[]} players
   * @param {Object[]} votes
   * @returns {Object} Voting resolution result
   */
  resolveVoting(players, votes) {
    return this.voteResolver.resolve(players, votes);
  }

  /**
   * Checks whether either the Town or Mafia has achieved victory.
   * @param {Object[]} players
   * @returns {'town'|'mafia'|null}
   */
  getWinner(players) {
    return this.victory.evaluate(players);
  }

  /**
   * Returns alive players.
   * @param {Object[]} players
   * @returns {Object[]}
   */
  getAlivePlayers(players) {
    return players.filter(p => p.alive);
  }

  /**
   * Returns deceased players.
   * @param {Object[]} players
   * @returns {Object[]}
   */
  getDeadPlayers(players) {
    return players.filter(p => !p.alive);
  }

  /**
   * Computes eligible target players for a given actor and their role.
   * @param {Object} rawActor
   * @param {Object[]} rawPlayers
   * @returns {Object[]}
   */
  getEligibleTargets(rawActor, rawPlayers) {
    const actor = Player.from(rawActor);
    const players = rawPlayers.map(p => Player.from(p));

    if (actor.hacked) return [];

    const role = this.registry.get(actor.roleId);
    if (!role?.action) return [];

    // Check one-shot resource limits
    if (role.id === "vigilante" && actor.vigilanteShotUsed) return [];
    if (role.id === "psychic" && actor.psychicPowerUsed) return [];

    return players
      .filter(target => role.canTarget(actor, target))
      .map(p => p.toPlainObject());
  }

  /**
   * Retrieves a role by ID.
   * @param {string} roleId
   * @returns {Object|null}
   */
  getRole(roleId) {
    return this.registry.get(roleId)?.toPlainObject() ?? null;
  }
}

// Global shared singleton instance of the GameEngine
export const gameEngine = new GameEngine();
