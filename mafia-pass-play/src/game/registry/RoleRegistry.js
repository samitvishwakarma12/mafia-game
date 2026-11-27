/**
 * @file RoleRegistry.js
 * @description Central Registry providing lookup and categorization for all system roles.
 */

import {
  VillagerRole,
  DoctorRole,
  ElderRole,
  SoldierRole,
  BestFriendsRole,
  JudgeRole,
  NurseRole,
  PsychicRole,
  PoliticianRole,
  PoliceRole,
  VigilanteRole,
  DetectiveRole,
  MafiaRole,
  SpyRole,
  HackerRole,
  NecromancerRole
} from "../models/Role.js";

export class RoleRegistry {
  constructor() {
    /** @type {Map<string, import('../models/Role.js').Role>} */
    this._roles = new Map();
    this._registerDefaults();
  }

  _registerDefaults() {
    const defaultRoles = [
      new VillagerRole(),
      new DoctorRole(),
      new ElderRole(),
      new SoldierRole(),
      new BestFriendsRole(),
      new JudgeRole(),
      new NurseRole(),
      new PsychicRole(),
      new PoliticianRole(),
      new PoliceRole(),
      new VigilanteRole(),
      new DetectiveRole(),
      new MafiaRole(),
      new SpyRole(),
      new HackerRole(),
      new NecromancerRole()
    ];

    defaultRoles.forEach(role => this.register(role));
  }

  /**
   * Registers a new or custom role into the registry.
   * @param {import('../models/Role.js').Role} role
   */
  register(role) {
    if (!role?.id) {
      throw new Error("Cannot register a role without a valid ID.");
    }
    this._roles.set(role.id, role);
  }

  /**
   * Retrieves a role by its unique ID.
   * @param {string} id
   * @returns {import('../models/Role.js').Role|null}
   */
  get(id) {
    return this._roles.get(id) ?? null;
  }

  /**
   * Checks if a role ID is registered.
   * @param {string} id
   * @returns {boolean}
   */
  has(id) {
    return this._roles.has(id);
  }

  /**
   * Returns an array of all registered roles.
   * @returns {import('../models/Role.js').Role[]}
   */
  getAll() {
    return Array.from(this._roles.values());
  }

  /**
   * Filters roles by category ('civilian', 'police', 'mafia').
   * @param {'civilian'|'police'|'mafia'} category
   * @returns {import('../models/Role.js').Role[]}
   */
  getByCategory(category) {
    return this.getAll().filter(r => r.category === category);
  }

  /**
   * Filters roles by team ('town'|'mafia').
   * @param {'town'|'mafia'} team
   * @returns {import('../models/Role.js').Role[]}
   */
  getByTeam(team) {
    return this.getAll().filter(r => r.team === team);
  }

  /**
   * Returns a plain key-value dictionary { [roleId]: plainRoleObject }
   * for backward compatibility.
   * @returns {Record<string, Object>}
   */
  toDictionary() {
    const dict = {};
    for (const [id, role] of this._roles.entries()) {
      dict[id] = role.toPlainObject();
    }
    return dict;
  }
}

// Global shared singleton instance
export const roleRegistry = new RoleRegistry();
