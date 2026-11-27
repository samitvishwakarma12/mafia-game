/**
 * @file Vote.js
 * @description Encapsulates a ballot cast during daytime voting.
 */

export class Vote {
  /**
   * @param {Object} params
   * @param {string} params.playerId - Casting voter ID
   * @param {string|null} [params.targetId=null] - Target player ID (or null for abstain)
   */
  constructor({ playerId, targetId = null }) {
    if (!playerId) {
      throw new Error(`Vote requires playerId.`);
    }

    this.playerId = playerId;
    this.targetId = targetId ?? null;
  }

  isAbstention() {
    return this.targetId === null;
  }

  toPlainObject() {
    return {
      playerId: this.playerId,
      targetId: this.targetId
    };
  }

  static from(raw) {
    if (raw instanceof Vote) return raw;
    return new Vote(raw);
  }
}
