import { ROLES } from "./roles.js";

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function getAutomaticRoles(playerCount) {
  const mafiaCount = Math.max(1, Math.floor(playerCount / 4));

  // Determine mafia roles
  const mafiaPool = ["spy", "hacker", "necromancer"];
  const selectedMafiaRoles = ["mafia"];
  
  for (let i = 1; i < mafiaCount; i++) {
    if (i <= mafiaPool.length) {
      selectedMafiaRoles.push(mafiaPool[i - 1]);
    } else {
      selectedMafiaRoles.push("mafia");
    }
  }

  // Mandatory base roles
  const roleList = [...selectedMafiaRoles, "doctor", "police"];

  // Optional town power roles based on player count
  const townPool = [
    "soldier",
    "elder",
    "detective",
    "vigilante",
    "judge",
    "nurse",
    "psychic",
    "politician"
  ];

  let remainingSlots = playerCount - roleList.length;

  if (remainingSlots < 0) {
    throw new Error("Not enough players for this role configuration.");
  }

  // If we have enough players (e.g. 8+), add a pair of best friends if room allows
  if (remainingSlots >= 4 && playerCount >= 8) {
    roleList.push("best_friends", "best_friends");
    remainingSlots -= 2;
  }

  // Add random special town roles for larger games
  const shuffledTownPool = shuffle(townPool);
  while (remainingSlots > 2 && shuffledTownPool.length > 0) {
    roleList.push(shuffledTownPool.pop());
    remainingSlots--;
  }

  // Fill the rest with villagers
  roleList.push(...Array(remainingSlots).fill("villager"));

  return roleList;
}

function getManualRoles(playerCount, roleLimits) {
  const counts = {};
  let assigned = 0;

  for (const roleId of Object.keys(ROLES)) {
    const limits = roleLimits[roleId] ?? { min: 0, max: 0 };
    const { min = 0, max = 0 } = limits;

    if (
      !Number.isInteger(min) ||
      !Number.isInteger(max) ||
      min < 0 ||
      max < min ||
      max > playerCount
    ) {
      throw new Error(`Invalid limits for ${ROLES[roleId]?.name ?? roleId}.`);
    }

    counts[roleId] = min;
    assigned += min;
  }

  // Check that at least one mafia role is present
  const totalMafiaMin = Object.keys(ROLES)
    .filter(id => ROLES[id].team === "mafia")
    .reduce((sum, id) => sum + (counts[id] || 0), 0);

  if (totalMafiaMin < 1 && (!roleLimits.mafia || roleLimits.mafia.max < 1)) {
    throw new Error("At least one Mafia role is required.");
  }

  if (assigned > playerCount) {
    throw new Error("Minimum role counts exceed player count.");
  }

  const maximumCapacity = Object.keys(ROLES).reduce(
    (sum, roleId) => sum + (roleLimits[roleId]?.max ?? 0),
    0
  );

  if (maximumCapacity < playerCount) {
    throw new Error("Maximum role counts cannot accommodate everyone.");
  }

  while (assigned < playerCount) {
    const availableRoles = Object.keys(ROLES).filter(
      roleId => (counts[roleId] || 0) < (roleLimits[roleId]?.max ?? 0)
    );

    if (availableRoles.length === 0) {
      throw new Error("Unable to fill all player positions.");
    }

    const selectedRole = availableRoles[
      Math.floor(Math.random() * availableRoles.length)
    ];

    counts[selectedRole] = (counts[selectedRole] || 0) + 1;
    assigned++;
  }

  return Object.entries(counts).flatMap(
    ([roleId, count]) => Array(count).fill(roleId)
  );
}

export function assignRoles(playerCount, assignment, roleLimits) {
  if (!Number.isInteger(playerCount) || playerCount < 4) {
    throw new Error("A minimum of four players is required.");
  }

  const roleList = assignment === "manual"
    ? getManualRoles(playerCount, roleLimits)
    : getAutomaticRoles(playerCount);

  return shuffle(roleList);
}

export function createPlayers(names, assignment, roleLimits) {
  const roleList = assignRoles(
    names.length,
    assignment,
    roleLimits
  );

  const players = names.map((name, index) => ({
    id: `player-${index + 1}`,
    name,
    roleId: roleList[index],
    alive: true,
    shieldUsed: false,
    partnerId: null,
    psychicPowerUsed: false,
    vigilanteShotUsed: false,
    hacked: false,
    perjuryProtected: false
  }));

  // Link Best Friends in pairs
  const bestFriends = players.filter(p => p.roleId === "best_friends");
  for (let i = 0; i < bestFriends.length - 1; i += 2) {
    const p1 = bestFriends[i];
    const p2 = bestFriends[i + 1];
    p1.partnerId = p2.id;
    p2.partnerId = p1.id;
  }

  return players;
}
