/**
 * @file Role.js
 * @description Defines the object-oriented Role hierarchy with polymorphic behavior and descriptors.
 */

/**
 * Base abstract-style Role class.
 */
export class Role {
  /**
   * @param {Object} options
   * @param {string} options.id - Unique role ID
   * @param {string} options.name - Human-readable name
   * @param {string} options.icon - Default fallback unicode icon
   * @param {'town'|'mafia'} options.team - Faction allegiance
   * @param {'civilian'|'police'|'mafia'} options.category - Faction subtype
   * @param {string} options.description - Flavor & rule text
   * @param {Object|null} [options.action=null] - Night action specification
   * @param {'alive'|'dead'|'nonMafia'|null} [options.targetRule=null] - Targeting criteria
   * @param {boolean} [options.allowSelf=false] - Can target self
   */
  constructor({
    id,
    name,
    icon,
    team,
    category,
    description,
    action = null,
    targetRule = null,
    allowSelf = false
  }) {
    this.id = id;
    this.name = name;
    this.icon = icon;
    this.team = team;
    this.category = category;
    this.description = description;
    this.action = action;
    this.targetRule = targetRule;
    this.allowSelf = Boolean(allowSelf);
  }

  isMafia() {
    return this.team === "mafia";
  }

  isTown() {
    return this.team === "town";
  }

  hasNightAction() {
    return Boolean(this.action);
  }

  /**
   * Validates if a target player is eligible for this role's action.
   * @param {import('./Player').Player} actor
   * @param {import('./Player').Player} target
   * @returns {boolean}
   */
  canTarget(actor, target) {
    if (!this.action) return false;
    if (actor.hacked) return false;

    // Self-target check
    if (target.id === actor.id && !this.allowSelf && this.id !== "mafia") {
      return false;
    }

    if (this.targetRule === "dead") {
      return !target.alive;
    }

    if (!target.alive) return false;

    switch (this.targetRule) {
      case "nonMafia":
        return true; // Mafia can target anyone (or self if deciding sacrifice)
      case "alive":
        return true;
      default:
        return false;
    }
  }

  toPlainObject() {
    return {
      id: this.id,
      name: this.name,
      icon: this.icon,
      team: this.team,
      category: this.category,
      description: this.description,
      action: this.action ? { ...this.action } : null,
      targetRule: this.targetRule,
      allowSelf: this.allowSelf
    };
  }
}

// ==========================================
// Specialized Role Subclasses
// ==========================================

export class VillagerRole extends Role {
  constructor() {
    super({
      id: "villager",
      name: "Villager",
      icon: "☀",
      team: "town",
      category: "civilian",
      description: "No night ability. Discuss during the day and vote to eliminate Mafia players.",
      action: null,
      targetRule: null,
      allowSelf: false
    });
  }
}

export class DoctorRole extends Role {
  constructor() {
    super({
      id: "doctor",
      name: "Doctor",
      icon: "✚",
      team: "town",
      category: "civilian",
      description: "Choose one alive player each night to protect them from Mafia and Vigilante attacks. You may protect yourself.",
      action: {
        type: "protect",
        label: "Select a player to protect",
        description: "Prevents lethal night attacks against the selected player tonight."
      },
      targetRule: "alive",
      allowSelf: true
    });
  }
}

export class ElderRole extends Role {
  constructor() {
    super({
      id: "elder",
      name: "Elder",
      icon: "📜",
      team: "town",
      category: "civilian",
      description: "No night ability. If a daytime vote ends in a tie, the player you voted for is eliminated.",
      action: null,
      targetRule: null,
      allowSelf: false
    });
  }
}

export class SoldierRole extends Role {
  constructor() {
    super({
      id: "soldier",
      name: "Soldier",
      icon: "🛡️",
      team: "town",
      category: "civilian",
      description: "Passive ability. Automatically survives one lethal night attack, which breaks your armor for the rest of the game.",
      action: null,
      targetRule: null,
      allowSelf: false
    });
  }
}

export class BestFriendsRole extends Role {
  constructor() {
    super({
      id: "best_friends",
      name: "Best Friends",
      icon: "🤝",
      team: "town",
      category: "civilian",
      description: "Paired with one other Best Friend. If either of you is targeted by a lethal night attack, the partner is eliminated instead.",
      action: null,
      targetRule: null,
      allowSelf: false
    });
  }
}

export class JudgeRole extends Role {
  constructor() {
    super({
      id: "judge",
      name: "Judge",
      icon: "⚖️",
      team: "town",
      category: "civilian",
      description: "Choose one alive player each night to protect them from being eliminated in the next daytime vote.",
      action: {
        type: "perjury",
        label: "Select a player to grant vote immunity",
        description: "The selected player cannot be eliminated in the next daytime vote."
      },
      targetRule: "alive",
      allowSelf: true
    });
  }
}

export class NurseRole extends Role {
  constructor() {
    super({
      id: "nurse",
      name: "Nurse",
      icon: "💉",
      team: "town",
      category: "civilian",
      description: "Choose one alive player each night. If no Doctor is alive, your target is protected from attacks. If a Doctor is alive and you target them, attacks on the Doctor have a 50% chance to fail.",
      action: {
        type: "nurseProtect",
        label: "Select a player to assist",
        description: "Protects your target if no Doctor is alive; gives the Doctor 50% protection if you target them."
      },
      targetRule: "alive",
      allowSelf: true
    });
  }
}

export class PsychicRole extends Role {
  constructor() {
    super({
      id: "psychic",
      name: "Psychic",
      icon: "🔮",
      team: "town",
      category: "civilian",
      description: "Once per game, choose a dead player to either revive them or reveal their exact role privately.",
      action: {
        type: "psychicPower",
        label: "Select a dead player",
        description: "Either bring the player back to life or reveal their role privately (one-time use)."
      },
      targetRule: "dead",
      allowSelf: false
    });
  }
}

export class PoliticianRole extends Role {
  constructor() {
    super({
      id: "politician",
      name: "Politician",
      icon: "🏛️",
      team: "town",
      category: "civilian",
      description: "Passive ability. You cannot be eliminated by daytime town voting.",
      action: null,
      targetRule: null,
      allowSelf: false
    });
  }
}

export class PoliceRole extends Role {
  constructor() {
    super({
      id: "police",
      name: "Police",
      icon: "⌕",
      team: "town",
      category: "police",
      description: "Investigate one alive player each night to learn whether they belong to the Mafia.",
      action: {
        type: "investigate",
        label: "Select a player to investigate",
        description: "Shows whether the selected player is Mafia or not."
      },
      targetRule: "alive",
      allowSelf: false
    });
  }
}

export class VigilanteRole extends Role {
  constructor() {
    super({
      id: "vigilante",
      name: "Vigilante",
      icon: "🎯",
      team: "town",
      category: "police",
      description: "Once per game, choose an alive player at night to eliminate them.",
      action: {
        type: "vigilanteKill",
        label: "Select a player to eliminate",
        description: "Eliminates the selected player tonight (one-time use)."
      },
      targetRule: "alive",
      allowSelf: false
    });
  }
}

export class DetectiveRole extends Role {
  constructor() {
    super({
      id: "detective",
      name: "Detective",
      icon: "🕵️",
      team: "town",
      category: "police",
      description: "Select one alive player each night. On the next night, you see everyone who targeted them.",
      action: {
        type: "track",
        label: "Select a player to monitor",
        description: "Records which players target the selected player tonight."
      },
      targetRule: "alive",
      allowSelf: false
    });
  }
}

export class MafiaRole extends Role {
  constructor() {
    super({
      id: "mafia",
      name: "Mafia",
      icon: "♠",
      team: "mafia",
      category: "mafia",
      description: "Vote with the Mafia team each night to eliminate one non-Mafia player.",
      action: {
        type: "mafiaVote",
        label: "Select a target to eliminate",
        description: "Vote to eliminate one player tonight, or skip."
      },
      targetRule: "nonMafia",
      allowSelf: false
    });
  }
}

export class SpyRole extends Role {
  constructor() {
    super({
      id: "spy",
      name: "Spy",
      icon: "🕶️",
      team: "mafia",
      category: "mafia",
      description: "Inspect one alive player each night to learn their exact role. Discovered roles are visible to all Mafia players.",
      action: {
        type: "spyInvestigate",
        label: "Select a player to inspect",
        description: "Reveals the player's exact role and shares it with the Mafia team."
      },
      targetRule: "alive",
      allowSelf: false
    });
  }
}

export class HackerRole extends Role {
  constructor() {
    super({
      id: "hacker",
      name: "Hacker",
      icon: "💻",
      team: "mafia",
      category: "mafia",
      description: "Select an alive player during daytime voting (or at night) to block their night ability for that night.",
      action: {
        type: "hack",
        label: "Select a player to block",
        description: "Disables the selected player's night action tonight."
      },
      targetRule: "alive",
      allowSelf: false
    });
  }
}

export class NecromancerRole extends Role {
  constructor() {
    super({
      id: "necromancer",
      name: "Necromancer",
      icon: "💀",
      team: "mafia",
      category: "mafia",
      description: "Select a dead player each night to use their night ability on an alive target.",
      action: {
        type: "necromance",
        label: "Select a dead player",
        description: "Uses the selected dead player's night ability tonight."
      },
      targetRule: "dead",
      allowSelf: false
    });
  }
}
