import { Suspense, lazy, useState } from "react";
import "./Home.css";
import PreferencesModal from "../components/home/PreferencesModal";
import { usePreferences } from "../hooks/usePreferences";
import { triggerHaptic } from "../utils/haptics";

const Landing3DScene = lazy(() => import("../components/home/Landing3DScene"));

function Home({ onStart, onOpenRoles, onOpenProfiles, onOpenChangelog, onOpenRules }) {
  const [scenePulse, setScenePulse] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { websiteStyle } = usePreferences();
  const is3D = websiteStyle === "3d";

  const handleStartClick = () => {
    triggerHaptic("confirm");
    if (is3D) setScenePulse((n) => n + 1);
    onStart();
  };

  const handleOpenRolesClick = () => {
    triggerHaptic("tap");
    onOpenRoles();
  };

  const handleOpenRulesClick = () => {
    triggerHaptic("tap");
    onOpenRules();
  };

  const handleOpenSettings = () => {
    triggerHaptic("tap");
    setSettingsOpen(true);
  };

  return (
    <main className={`home ${is3D ? "home-style-3d" : "home-style-simple"}`}>
      {is3D ? (
        <Suspense fallback={null}>
          <Landing3DScene accentPulse={scenePulse} />
        </Suspense>
      ) : (
        <div className="home-simple-backdrop" aria-hidden="true" />
      )}
      <div className="home-vignette" aria-hidden="true" />

      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">♟</span>
          <span>MAFIA<span className="brand-accent">.</span></span>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-link-btn"
            onClick={() => {
              triggerHaptic("tap");
              onOpenProfiles();
            }}
          >
            Profiles
          </button>
          <button type="button" className="nav-link-btn" onClick={handleOpenRolesClick}>
            16 Roles
          </button>
          <button type="button" className="nav-link-btn" onClick={handleOpenRulesClick}>
            Rules
          </button>
          <button
            type="button"
            className="nav-link-btn"
            onClick={() => {
              triggerHaptic("tap");
              onOpenChangelog();
            }}
          >
            Changelog
          </button>
          <button
            type="button"
            className="nav-settings-btn"
            onClick={handleOpenSettings}
          >
            ⚙ Settings
          </button>
          <div className="nav-tag">
            <span className="online-dot"></span>
            PASS &amp; PLAY
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-centerpiece">
          <div className="eyebrow">
            {is3D ? "INTERACTIVE 3D NOIR · ONE DEVICE" : "PASS & PLAY · ONE DEVICE"}
          </div>

          <h1>
            Pass &amp; Play <span>Mafia</span>
          </h1>

          <p className="hero-description">
            A tactical social deduction game for 4 or more players. Move through the
            Civic Square in secret at night, debate under the streetlights by day, and
            unmask the Mafia before they seize the town.
          </p>

          <div className="hero-actions">
            <button className="start-button" onClick={handleStartClick}>
              Start New Game <span>→</span>
            </button>

            <div className="hero-secondary-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={handleOpenRolesClick}
              >
                Explore 16 Roles
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={handleOpenRulesClick}
              >
                Read Game Rules
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={handleOpenSettings}
              >
                ⚙ Preferences
              </button>
            </div>
          </div>

          <div className="hero-highlights">
            <div className="highlight-card">
              <strong>16 Unique Roles</strong>
              <span>Civilian, Police &amp; Law, and Mafia Syndicate</span>
            </div>
            <div className="highlight-card">
              <strong>Tactile Haptics</strong>
              <span>Distinct feedback for reveals, votes &amp; eliminations</span>
            </div>
            <div className="highlight-card">
              <strong>Zero Setup Hassle</strong>
              <span>Player roster saved automatically between rounds</span>
            </div>
          </div>
        </div>
      </section>

      <section className="flow-section" aria-label="How Pass and Play Works">
        <div className="flow-grid">
          <div className="flow-card">
            <span className="flow-step">01 · SECRET REVEAL</span>
            <h3>Pass the Device</h3>
            <p>
              Each player privately views their illustrated role card with haptic
              confirmation before passing the phone.
            </p>
          </div>
          <div className="flow-card">
            <span className="flow-step">02 · NIGHT PHASE</span>
            <h3>Strike in the Shadows</h3>
            <p>
              Doctors shield, Detectives stake out, Hackers jam abilities, and the
              Mafia chooses their target.
            </p>
          </div>
          <div className="flow-card">
            <span className="flow-step">03 · DAY TRIBUNAL</span>
            <h3>Debate &amp; Vote</h3>
            <p>
              Watch the live discussion timer, weigh alibis, and cast secret ballots to
              eliminate suspects.
            </p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>MAFIA. © 2026</span>
        <span>LOCAL PASS &amp; PLAY EDITION</span>
      </footer>

      <PreferencesModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}

export default Home;
