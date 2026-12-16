import { useEffect, useState } from "react";

import Home from "./screens/Home";
import Settings from "./screens/Settings";
import Rules from "./screens/Rules";
import Roles from "./screens/Roles";
import Profiles from "./screens/Profiles";
import Changelog from "./screens/Changelog";
import RoleReveal from "./screens/RoleReveal";
import Game from "./screens/Game";

import { roleDistributionService } from "./game/services/RoleDistributionService";
import { playMusicTheme } from "./utils/music";
import nightBg from "./assets/background/Civic Square_Night.png";
import dayBg from "./assets/background/Civic Square_ Day.png";
import alley4kBg from "./assets/background/Alley_3D_Noir_4K.jpg";

import "./App.css";

function App() {
  const [screen, setScreen] = useState("home");
  const [rulesOrigin, setRulesOrigin] = useState("home");
  const [gameSettings, setGameSettings] = useState(null);
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    if (screen === "reveal") {
      playMusicTheme("night");
    } else if (screen !== "game") {
      playMusicTheme("party");
    }
  }, [screen]);

  useEffect(() => {
    [nightBg, dayBg, alley4kBg].forEach((src) => {
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, []);

  const handleStart = () => {
    setScreen("settings");
  };

  const handleContinue = (settings) => {
    setGameSettings(settings);
    setRulesOrigin("settings");
    setScreen("rules");
  };

  const handleRulesContinue = () => {
    const entries = gameSettings?.participants ?? gameSettings?.playerNames;
    if (!Array.isArray(entries) || entries.length < 4) {
      setScreen("settings");
      return;
    }

    try {
      const assignedPlayers = roleDistributionService.createPlayers(entries);
      setPlayers(assignedPlayers);
      setScreen("reveal");
    } catch {
      setScreen("settings");
    }
  };

  const handleRevealComplete = (revealedPlayers) => {
    setPlayers(revealedPlayers);
    setScreen("game");
  };

  return (
    <div className="app">
      <div key={screen} className="screen-transition">
        {screen === "home" && (
          <Home
            onStart={handleStart}
            onOpenRoles={() => setScreen("roles")}
            onOpenProfiles={() => setScreen("profiles")}
            onOpenChangelog={() => setScreen("changelog")}
            onOpenRules={() => {
              setRulesOrigin("home");
              setScreen("rules");
            }}
          />
        )}

        {screen === "changelog" && (
          <Changelog
            onBack={() => setScreen("home")}
            onStartGame={handleStart}
          />
        )}

        {screen === "profiles" && (
          <Profiles
            onBack={() => setScreen("home")}
            onStartGame={handleStart}
          />
        )}

        {screen === "roles" && (
          <Roles
            onBack={() => setScreen("home")}
            onStart={handleStart}
          />
        )}

        {screen === "settings" && (
          <Settings
            initialSettings={gameSettings}
            onBack={() => setScreen("home")}
            onOpenProfiles={() => setScreen("profiles")}
            onContinue={handleContinue}
          />
        )}

        {screen === "rules" && (
          <Rules
            onBack={() => setScreen(rulesOrigin)}
            onContinue={rulesOrigin === "settings" ? handleRulesContinue : null}
            onOpenRoles={rulesOrigin === "home" ? () => setScreen("roles") : null}
          />
        )}

        {screen === "reveal" && (
          <RoleReveal
            players={players}
            onBack={() => {
              setRulesOrigin("settings");
              setScreen("rules");
            }}
            onComplete={handleRevealComplete}
          />
        )}

        {screen === "game" && (
          <Game
            settings={gameSettings}
            initialPlayers={players}
            onBack={() => setScreen("settings")}
          />
        )}
      </div>
    </div>
  );
}

export default App;
