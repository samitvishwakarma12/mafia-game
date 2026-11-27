export const ROLES = {
  // === CIVILIAN (TOWN) ===
  villager: {
    id: "villager",
    name: "Villager",
    icon: "☀",
    team: "town",
    category: "civilian",
    description: "You have no special night power. Use daytime discussion and voting to find the Mafia.",
    action: null,
    targetRule: null,
    allowSelf: false
  },

  doctor: {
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
  },

  elder: {
    id: "elder",
    name: "Elder",
    icon: "📜",
    team: "town",
    category: "civilian",
    description: "Respected town leader. If a daytime vote ends in a tie, whoever you voted for is lynched.",
    action: null,
    targetRule: null,
    allowSelf: false
  },

  soldier: {
    id: "soldier",
    name: "Soldier",
    icon: "🛡️",
    team: "town",
    category: "civilian",
    description: "Tough defender with body armor. You can survive a Mafia attack once.",
    action: null,
    targetRule: null,
    allowSelf: false
  },

  best_friends: {
    id: "best_friends",
    name: "Best Friends",
    icon: "🤝",
    team: "town",
    category: "civilian",
    description: "A bonded pair. If your best friend is targeted for elimination, you sacrifice yourself and die instead.",
    action: null,
    targetRule: null,
    allowSelf: false
  },

  judge: {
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
  },

  nurse: {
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
  },

  psychic: {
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
  },

  politician: {
    id: "politician",
    name: "Politician",
    icon: "🏛️",
    team: "town",
    category: "civilian",
    description: "Holds public office and diplomatic immunity. You cannot be lynched by daytime town voting.",
    action: null,
    targetRule: null,
    allowSelf: false
  },

  // === POLICE (TOWN) ===
  police: {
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
  },

  vigilante: {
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
  },

  detective: {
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
  },

  // === MAFIA ===
  mafia: {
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
  },

  spy: {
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
  },

  hacker: {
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
  },

  necromancer: {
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
  }
};

export function getRole(roleId) {
  return ROLES[roleId] ?? null;
}

export function getRolesByCategory(category) {
  return Object.values(ROLES).filter(r => r.category === category);
}

export function getRolesByTeam(team) {
  return Object.values(ROLES).filter(r => r.team === team);
}
