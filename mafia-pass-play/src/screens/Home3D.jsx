import { Suspense, lazy, useState } from "react";
import "./Home3D.css";
import { triggerHaptic } from "../utils/haptics";

const Landing3DScene = lazy(() => import("../components/home/Landing3DScene"));

function Home3D({
  onStart,
  onOpenRoles,
  onOpenProfiles,
  onOpenChangelog,
  onOpenRules,
  onOpenSettings
}) {
  const [scenePulse, setScenePulse] = useState(0);

  return (
    <main className="home3d">
      <Suspense fallback={null}>
        <Landing3DScene accentPulse={scenePulse} />
      </Suspense>
      <div className="home3d-vignette" aria-hidden="true" />

      <nav className="home3d-navbar">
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
              onOpenSettings();
            }}
          >
            ⚙ Settings
          </button>
        </div>
      </nav>

      <div className="home3d-container">
        {/* Hero Split */}
        <section className="home3d-hero">
          <div className="home3d-hero-copy">
            <div className="home3d-eyebrow-pill">
              <span className="telemetry-dot" />
              <span>LOCAL PASS &amp; PLAY · 4+ PLAYERS</span>
            </div>

            <h1>
              Pass &amp; Play
              <span> Mafia.</span>
            </h1>

            <p className="home3d-lead">
              One device. Hidden roles. Every nightfall brings secret alliances,
              investigations, and sabotage—followed by tense daytime debate and
              secret town ballots.
            </p>

            <div className="home3d-cta-row">
              <button
                type="button"
                className="home3d-primary-btn"
                onClick={() => {
                  triggerHaptic("confirm");
                  setScenePulse((n) => n + 1);
                  onStart();
                }}
              >
                Start New Game <span>→</span>
              </button>

              <button
                type="button"
                className="home3d-ghost-btn"
                onClick={() => {
                  triggerHaptic("tap");
                  onOpenProfiles();
                }}
              >
                Player Profiles
              </button>

              <button
                type="button"
                className="home3d-ghost-btn"
                onClick={() => {
                  triggerHaptic("tap");
                  onOpenRoles();
                }}
              >
                16 Roles
              </button>
            </div>
          </div>

          {/* Open right-side stage for the 3D floating card fan */}
          <div className="home3d-hero-stage-spacer" aria-hidden="true" />
        </section>

        {/* Unified Content Surface */}
        <section className="home3d-surface" aria-label="Game Overview">
          <div className="home3d-surface-block">
            <div className="home3d-block-header">
              <span className="home3d-eyebrow">BUILT FOR THE TABLE</span>
              <h2>Everything You Need on One Device</h2>
            </div>

            <div className="home3d-grid-3">
              <article className="home3d-cell">
                <span className="cell-kicker">01 · PROFILES</span>
                <h3>Saved Role Preferences</h3>
                <p>
                  Create local player profiles with up to 3 Civilian, 2 Police, and
                  2 Mafia preferred roles, or add Guest players for random assignment.
                </p>
              </article>

              <article className="home3d-cell">
                <span className="cell-kicker">02 · TACTICAL HUD</span>
                <h3>Complex or Simple View</h3>
                <p>
                  Play with the 3-panel Tactical Noir HUD (Phase Timeline, Roster,
                  Public Chronicle) or switch to Simple card mode in Settings.
                </p>
              </article>

              <article className="home3d-cell">
                <span className="cell-kicker">03 · AUDIO &amp; HAPTICS</span>
                <h3>Adaptive Atmosphere</h3>
                <p>
                  Procedural Web Audio shifts from party lounge to moody nights,
                  calm days, and custom victory fanfares—with silent night turns.
                </p>
              </article>
            </div>
          </div>

          <div className="home3d-surface-divider" />

          <div className="home3d-surface-block">
            <div className="home3d-block-header home3d-block-header-row">
              <div>
                <span className="home3d-eyebrow">THREE ALLIANCES</span>
                <h2>16 Distinct Roles</h2>
              </div>
              <button
                type="button"
                className="home3d-inline-link"
                onClick={() => {
                  triggerHaptic("tap");
                  onOpenRoles();
                }}
              >
                Inspect 3D Dossiers →
              </button>
            </div>

            <div className="home3d-grid-3">
              <div className="home3d-alliance town">
                <span className="alliance-count">9 ROLES</span>
                <h3>Town Civilians</h3>
                <p>
                  Doctor, Nurse, Soldier, Elder, Judge, Politician, Psychic, Best
                  Friends, and Villager.
                </p>
              </div>

              <div className="home3d-alliance police">
                <span className="alliance-count">3 ROLES</span>
                <h3>Police &amp; Law</h3>
                <p>
                  Police, Detective, and Vigilante—investigating allegiances,
                  visitors, and delivering justice.
                </p>
              </div>

              <div className="home3d-alliance mafia">
                <span className="alliance-count">4 ROLES</span>
                <h3>Mafia Syndicate</h3>
                <p>
                  Mafia, Spy, Hacker, and Necromancer—eliminating targets, stealing
                  intel, and jamming abilities.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Grounded Launch Strip */}
        <section className="home3d-launch-bar">
          <div>
            <h2>Ready to gather the town?</h2>
            <p>Select saved profiles or add guests in under 30 seconds.</p>
          </div>
          <button
            type="button"
            className="home3d-primary-btn"
            onClick={() => {
              triggerHaptic("confirm");
              setScenePulse((n) => n + 1);
              onStart();
            }}
          >
            Start New Game →
          </button>
        </section>
      </div>

      <footer className="home3d-footer">
        <span>MAFIA. © 2026</span>
        <span>LOCAL PASS &amp; PLAY · MIT LICENSE</span>
      </footer>
    </main>
  );
}

export default Home3D;
