/**
 * @file Player.js
 * @description Encapsulates player identity, state, and role attributes in an object-oriented model.
 */

export class Player {
  /**
   * @param {Object} params
   * @param {string} params.id - Unique player identifier (e.g. 'player-1')
   * @param {string} params.name - User-facing display name
   * @param {string} params.roleId - Role identifier from RoleRegistry
   * @param {boolean} [params.alive=true] - Whether player is currently alive
   * @param {boolean} [params.shieldUsed=false] - Whether Soldier armor has been broken
   * @param {string|null} [params.partnerId=null] - Partner ID for Best Friends pairing
   * @param {boolean} [params.psychicPowerUsed=false] - Whether Psychic used their 1-shot ability
   * @param {boolean} [params.vigilanteShotUsed=false] - Whether Vigilante used their 1-shot shot
   * @param {boolean} [params.hacked=false] - Whether player is cyber-blocked for the night
   * @param {boolean} [params.perjuryProtected=false] - Whether Judge perjury protects player from next lynch
   */
  constructor({
    id,
    name,
    roleId,
    alive = true,
    shieldUsed = false,
    partnerId = null,
    psychicPowerUsed = false,
    vigilanteShotUsed = false,
    hacked = false,
    perjuryProtected = false
  }) {
    if (!id || !name || !roleId) {
      throw new Error(`Player constructor requires id, name, and roleId. Received: ${JSON.stringify({ id, name, roleId })}`);
    }

    this.id = id;
    this.name = name.trim();
    this.roleId = roleId;
    this.alive = Boolean(alive);
    this.shieldUsed = Boolean(shieldUsed);
    this.partnerId = partnerId ?? null;
    this.psychicPowerUsed = Boolean(psychicPowerUsed);
    this.vigilanteShotUsed = Boolean(vigilanteShotUsed);
    this.hacked = Boolean(hacked);
    this.perjuryProtected = Boolean(perjuryProtected);
  }

  /**
   * Eliminates the player from active life.
   */
  eliminate() {
    this.alive = false;
  }

  /**
   * Revives the player back to life.
   */
  revive() {
    this.alive = true;
  }

  /**
   * Marks the soldier armor shield as consumed.
   */
  breakShield() {
    this.shieldUsed = true;
  }

  /**
   * Marks psychic power as expended.
   */
  consumePsychicPower() {
    this.psychicPowerUsed = true;
  }

  /**
   * Marks vigilante shot as expended.
   */
  consumeVigilanteShot() {
    this.vigilanteShotUsed = true;
  }

  /**
   * Updates hacked status.
   * @param {boolean} hacked
   */
  setHacked(hacked) {
    this.hacked = Boolean(hacked);
  }

  /**
   * Grants or clears judge perjury protection.
   * @param {boolean} protectedStatus
   */
  setPerjuryProtected(protectedStatus) {
    this.perjuryProtected = Boolean(protectedStatus);
  }

  /**
   * Links this player to a best friend partner.
   * @param {string} partnerId
   */
  setPartner(partnerId) {
    this.partnerId = partnerId;
  }

  /**
   * Resets transient round-based status effects (e.g. at end of round).
   */
  resetRoundEffects() {
    this.hacked = false;
    this.perjuryProtected = false;
  }

  /**
   * Creates an exact clone of this player instance.
   * @returns {Player}
   */
  clone() {
    return new Player({
      id: this.id,
      name: this.name,
      roleId: this.roleId,
      alive: this.alive,
      shieldUsed: this.shieldUsed,
      partnerId: this.partnerId,
      psychicPowerUsed: this.psychicPowerUsed,
      vigilanteShotUsed: this.vigilanteShotUsed,
      hacked: this.hacked,
      perjuryProtected: this.perjuryProtected
    });
  }

  /**
   * Serializes the player instance to a clean plain JavaScript object.
   * @returns {Object}
   */
  toPlainObject() {
    return {
      id: this.id,
      name: this.name,
      roleId: this.roleId,
      alive: this.alive,
      shieldUsed: this.shieldUsed,
      partnerId: this.partnerId,
      psychicPowerUsed: this.psychicPowerUsed,
      vigilanteShotUsed: this.vigilanteShotUsed,
      hacked: this.hacked,
      perjuryProtected: this.perjuryProtected
    };
  }

  /**
   * Instantiates a Player from a plain object.
   * @param {Object} raw
   * @returns {Player}
   */
  static from(raw) {
    if (raw instanceof Player) return raw.clone();
    return new Player(raw);
  }
}
