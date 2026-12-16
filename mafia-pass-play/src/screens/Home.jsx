import { useState } from "react";
import "./Home.css";
import Home3D from "./Home3D";
import PreferencesModal from "../components/home/PreferencesModal";
import { usePreferences } from "../hooks/usePreferences";
import { triggerHaptic } from "../utils/haptics";

function Home({ onStart, onOpenRoles, onOpenProfiles, onOpenChangelog, onOpenRules }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { websiteStyle } = usePreferences();

  if (websiteStyle === "3d") {
    return (
      <>
        <Home3D
          onStart={onStart}
          onOpenRoles={onOpenRoles}
          onOpenProfiles={onOpenProfiles}
          onOpenChangelog={onOpenChangelog}
          onOpenRules={onOpenRules}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        <PreferencesModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </>
    );
  }

  return (
    <main className="home home-style-simple">
      <div className="home-simple-backdrop" aria-hidden="true" />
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
          <button
            type="button"
            className="nav-link-btn"
            onClick={() => {
              triggerHaptic("tap");
              onOpenRoles();
            }}
          >
            16 Roles
          </button>
          <button
            type="button"
            className="nav-link-btn"
            onClick={() => {
              triggerHaptic("tap");
              onOpenRules();
            }}
          >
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
            onClick={() => {
              triggerHaptic("tap");
              setSettingsOpen(true);
            }}
          >
            ⚙ Settings
          </button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-centerpiece">
          <div className="eyebrow">PASS &amp; PLAY · ONE DEVICE</div>

          <h1>
            Pass &amp; Play <span>Mafia</span>
          </h1>

          <p className="hero-description">
            A tactical social deduction game for 4 or more players. Move through the
            Civic Square in secret at night, debate under the streetlights by day, and
            unmask the Mafia before they seize the town.
          </p>

          <div className="hero-actions">
            <button
              className="start-button"
              onClick={() => {
                triggerHaptic("confirm");
                onStart();
              }}
            >
              Start New Game <span>→</span>
            </button>

            <div className="hero-secondary-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  triggerHaptic("tap");
                  onOpenRoles();
                }}
              >
                Explore 16 Roles
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  triggerHaptic("tap");
                  onOpenRules();
                }}
              >
                Read Game Rules
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  triggerHaptic("tap");
                  setSettingsOpen(true);
                }}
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
              <strong>Local Profiles</strong>
              <span>Save preferred roles per player</span>
            </div>
            <div className="highlight-card">
              <strong>Zero Setup Hassle</strong>
              <span>Switch between 3D and Simple modes anytime</span>
            </div>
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
