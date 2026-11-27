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
      description: "You have no special night power. Use daytime discussion and voting to find the Mafia.",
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
      description: "Protect someone from being eliminated by the Mafia.",
      action: {
        type: "protect",
        label: "Choose someone to protect",
        description: "Your protection prevents an attack tonight. You may also skip healing."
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
      description: "Respected town leader. If a daytime vote ends in a tie, whoever you voted for is lynched.",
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
      description: "Tough defender with body armor. You can survive a Mafia attack once.",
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
      description: "A bonded pair. If your best friend is targeted for elimination, you sacrifice yourself and die instead.",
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
      description: "Master of jurisprudence. Grant perjury to make a player safe from being lynched in the next voting session.",
      action: {
        type: "perjury",
        label: "Choose a player to grant immunity",
        description: "Perjury decree: make this player immune to being lynched in the next town vote."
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
      description: "Medical caregiver. If no Doctor is available, you save your target. If a Doctor is available and you target them, attacks on the Doctor are 50% likely to fail.",
      action: {
        type: "nurseProtect",
        label: "Choose a patient to assist",
        description: "Heal your target if no Doctor is alive; if you find the Doctor, they gain 50% protection."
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
      description: "Spiritual medium. Once per game, choose a fallen player to either revive them or burn their soul to reveal their true role.",
      action: {
        type: "psychicPower",
        label: "Select a fallen soul",
        description: "Choose a deceased player: revive them back to life OR burn their soul to uncover their role (1-shot)."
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
      description: "Holds public office and diplomatic immunity. You cannot be lynched by daytime town voting.",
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
      description: "Investigate someone each night to discover whether they belong to the Mafia.",
      action: {
        type: "investigate",
        label: "Choose someone to investigate",
        description: "Discover whether your target belongs to the Mafia."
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
      description: "Armed guardian. Once per game, you can shoot and eliminate any player at night.",
      action: {
        type: "vigilanteKill",
        label: "Choose a target to eliminate",
        description: "Fire a shot at night to eliminate any player. You may only do this once per game."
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
      description: "Stake out a player to uncover who targeted that player tonight.",
      action: {
        type: "track",
        label: "Stake out a player",
        description: "Observe a target tonight to see which players target them."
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
      description: "Work with the Mafia syndicate to eliminate the Town.",
      action: {
        type: "mafiaVote",
        label: "Choose a target",
        description: "Vote for someone to eliminate, or abstain tonight."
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
      description: "Infiltrate a player each night to uncover their exact role. Your discoveries are shared with the Mafia.",
      action: {
        type: "spyInvestigate",
        label: "Infiltrate a player",
        description: "Find out the exact role of a player. Known roles will be revealed to the Mafia."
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
      description: "Cyber specialist. Block a target player so they cannot perform any action next night.",
      action: {
        type: "hack",
        label: "Select a player to hack",
        description: "Block this player from performing their action tonight."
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
      description: "Dark conjurer. Select a deceased player to borrow and cast their ability tonight.",
      action: {
        type: "necromance",
        label: "Channel a fallen soul",
        description: "Channel a deceased player to borrow and cast their night ability."
      },
      targetRule: "dead",
      allowSelf: false
    });
  }
}
