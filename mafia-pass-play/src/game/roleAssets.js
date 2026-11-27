// Import Personified SVGs
import doctorPersonified from "../assets/role-icons/doctor-personified.svg";
import mafiaPersonified from "../assets/role-icons/mafia-personified.svg";
import policePersonified from "../assets/role-icons/police-personified.svg";
import villagerPersonified from "../assets/role-icons/villager-personified.svg";
import elderPersonified from "../assets/role-icons/elder-personified.svg";
import soldierPersonified from "../assets/role-icons/soldier-personified.svg";
import bestFriendsPersonified from "../assets/role-icons/best_friends-personified.svg";
import judgePersonified from "../assets/role-icons/judge-personified.svg";
import nursePersonified from "../assets/role-icons/nurse-personified.svg";
import psychicPersonified from "../assets/role-icons/psychic-personified.svg";
import politicianPersonified from "../assets/role-icons/politician-personified.svg";
import vigilantePersonified from "../assets/role-icons/vigilante-personified.svg";
import detectivePersonified from "../assets/role-icons/detective-personified.svg";
import spyPersonified from "../assets/role-icons/spy-personified.svg";
import hackerPersonified from "../assets/role-icons/hacker-personified.svg";
import necromancerPersonified from "../assets/role-icons/necromancer-personified.svg";

// Import Symbol SVGs
import doctorSymbol from "../assets/role-icons/doctor-symbol.svg";
import mafiaSymbol from "../assets/role-icons/mafia-symbol.svg";
import policeSymbol from "../assets/role-icons/police-symbol.svg";
import villagerSymbol from "../assets/role-icons/villager-symbol.svg";
import elderSymbol from "../assets/role-icons/elder-symbol.svg";
import soldierSymbol from "../assets/role-icons/soldier-symbol.svg";
import bestFriendsSymbol from "../assets/role-icons/best_friends-symbol.svg";
import judgeSymbol from "../assets/role-icons/judge-symbol.svg";
import nurseSymbol from "../assets/role-icons/nurse-symbol.svg";
import psychicSymbol from "../assets/role-icons/psychic-symbol.svg";
import politicianSymbol from "../assets/role-icons/politician-symbol.svg";
import vigilanteSymbol from "../assets/role-icons/vigilante-symbol.svg";
import detectiveSymbol from "../assets/role-icons/detective-symbol.svg";
import spySymbol from "../assets/role-icons/spy-symbol.svg";
import hackerSymbol from "../assets/role-icons/hacker-symbol.svg";
import necromancerSymbol from "../assets/role-icons/necromancer-symbol.svg";

export const ROLE_ASSETS = {
  // Civilian (Town)
  villager: { personified: villagerPersonified, symbol: villagerSymbol },
  doctor: { personified: doctorPersonified, symbol: doctorSymbol },
  elder: { personified: elderPersonified, symbol: elderSymbol },
  soldier: { personified: soldierPersonified, symbol: soldierSymbol },
  best_friends: { personified: bestFriendsPersonified, symbol: bestFriendsSymbol },
  judge: { personified: judgePersonified, symbol: judgeSymbol },
  nurse: { personified: nursePersonified, symbol: nurseSymbol },
  psychic: { personified: psychicPersonified, symbol: psychicSymbol },
  politician: { personified: politicianPersonified, symbol: politicianSymbol },

  // Police (Town)
  police: { personified: policePersonified, symbol: policeSymbol },
  vigilante: { personified: vigilantePersonified, symbol: vigilanteSymbol },
  detective: { personified: detectivePersonified, symbol: detectiveSymbol },

  // Mafia (Mafia)
  mafia: { personified: mafiaPersonified, symbol: mafiaSymbol },
  spy: { personified: spyPersonified, symbol: spySymbol },
  hacker: { personified: hackerPersonified, symbol: hackerSymbol },
  necromancer: { personified: necromancerPersonified, symbol: necromancerSymbol }
};
