/**
 * @file NightAction.js
 * @description Encapsulates a command/action submitted by a player during the secret night phase.
 */

export class NightAction {
  /**
   * @param {Object} params
   * @param {string} params.playerId - Acting player ID
   * @param {string} params.type - Action type identifier (e.g. 'protect', 'mafiaVote')
   * @param {string|null} [params.targetId=null] - Target player ID (or null for abstain)
   * @param {string} [params.subType] - Optional secondary action mode (e.g. 'burn' | 'revive')
   * @param {string} [params.subTargetId] - Optional secondary target (e.g. for necromancer)
   * @param {boolean} [params.blocked=false] - Whether this action was intercepted/hacked
   */
  constructor({
    playerId,
    type,
    targetId = null,
    subType = undefined,
    subTargetId = undefined,
    blocked = false
  }) {
    if (!playerId || !type) {
      throw new Error(`NightAction requires playerId and type. Received: ${JSON.stringify({ playerId, type })}`);
    }

    this.playerId = playerId;
    this.type = type;
    this.targetId = targetId ?? null;
    this.subType = subType;
    this.subTargetId = subTargetId;
    this.blocked = Boolean(blocked);
  }

  isAbstention() {
    return this.targetId === null;
  }

  appliesTo(targetId) {
    return !this.blocked && this.targetId === targetId;
  }

  toPlainObject() {
    return {
      playerId: this.playerId,
      type: this.type,
      targetId: this.targetId,
      subType: this.subType,
      subTargetId: this.subTargetId,
      blocked: this.blocked
    };
  }

  static from(raw) {
    if (raw instanceof NightAction) return raw;
    return new NightAction(raw);
  }
}
