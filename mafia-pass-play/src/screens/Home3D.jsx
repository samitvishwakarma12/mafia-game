import { Suspense, lazy, useEffect, useState } from "react";
import "./Home3D.css";
import { triggerHaptic } from "../utils/haptics";

const Landing3DScene = lazy(() => import("../components/home/Landing3DScene"));

const ACTS = [
  { id: "act-1", label: "01 · Civic Square" },
  { id: "act-2", label: "02 · Mechanics" },
  { id: "act-3", label: "03 · Alliances" },
  { id: "act-4", label: "04 · Launch" }
];

function Home3D({
  onStart,
  onOpenRoles,
  onOpenProfiles,
  onOpenChangelog,
  onOpenRules,
  onOpenSettings
}) {
  const [scenePulse, setScenePulse] = useState(0);
  const [activeAct, setActiveAct] = useState("act-1");

  useEffect(() => {
    const sections = ACTS.map((a) => document.getElementById(a.id)).filter(Boolean);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            setActiveAct(entry.target.id);
          }
        });
      },
      { threshold: 0.35 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToAct = (id) => {
    triggerHaptic("tap");
    setScenePulse((n) => n + 1);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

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

      {/* Right-Side 3D Camera Act Rail */}
      <aside className="home3d-act-rail" aria-label="3D Scene Acts">
        {ACTS.map((act) => (
          <button
            key={act.id}
            type="button"
            className={`home3d-act-dot ${activeAct === act.id ? "is-active" : ""}`}
            onClick={() => scrollToAct(act.id)}
            title={act.label}
          >
            <span className="act-dot-pip" />
            <span className="act-dot-label">{act.label}</span>
          </button>
        ))}
      </aside>

      {/* ACT I: Asymmetric Hero Stage */}
      <section id="act-1" className="home3d-section home3d-act-1 is-visible">
        <div className="home3d-hero-card">
          <div className="home3d-telemetry">
            <span className="telemetry-dot" />
            <span>CIVIC SQUARE 3D · PASS &amp; PLAY</span>
          </div>

          <h1>
            Deception in
            <span> Three Dimensions</span>
          </h1>

          <p className="home3d-lead">
            Pass a single device under the streetlights of Civic Square. Build local
            player profiles, plot in secret at night, and unmask the Syndicate before
            they outnumber the Town.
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
              Launch New Match <span>→</span>
            </button>
            <button
              type="button"
              className="home3d-ghost-btn"
              onClick={() => scrollToAct("act-2")}
            >
              Explore Scene ↓
            </button>
          </div>

          <div className="home3d-quick-strip">
            <button
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                onOpenProfiles();
              }}
            >
              <strong>Local Profiles</strong>
              <span>Save preferred roles</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                onOpenRoles();
              }}
            >
              <strong>16 Dossiers</strong>
              <span>3D inspectable cards</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                onOpenSettings();
              }}
            >
              <strong>Preferences</strong>
              <span>3D, HUD, Music &amp; Haptics</span>
            </button>
          </div>
        </div>
      </section>

      {/* ACT II: Staggered 3D Mechanics */}
      <section id="act-2" className="home3d-section home3d-act-2">
        <div className="home3d-section-head">
          <span className="home3d-eyebrow">ACT II · ARCHITECTED FOR PASS &amp; PLAY</span>
          <h2>Three Pillars of the Match</h2>
        </div>

        <div className="home3d-pillars">
          <article className="home3d-pillar pillar-1">
            <span className="pillar-num">01</span>
            <h3>Profile-Driven Roles</h3>
            <p>
              Save player profiles locally with up to 3 Civilian, 2 Police, and 2
              Mafia role preferences. Guests without profiles receive random roles.
            </p>
          </article>

          <article className="home3d-pillar pillar-2">
            <span className="pillar-num">02</span>
            <h3>Tactical Noir HUD</h3>
            <p>
              Switch between the 3-panel Complex Command HUD (with live Roster &amp;
              Chronicle) and the minimalist Simple card view.
            </p>
          </article>

          <article className="home3d-pillar pillar-3">
            <span className="pillar-num">03</span>
            <h3>Dynamic Audio &amp; Haptics</h3>
            <p>
              Procedural Web Audio shifts from upbeat lounge party to moody D-minor
              nights, calm marimba days, and custom victory fanfares.
            </p>
          </article>
        </div>
      </section>

      {/* ACT III: The Three Alliances */}
      <section id="act-3" className="home3d-section home3d-act-3">
        <div className="home3d-section-head">
          <span className="home3d-eyebrow">ACT III · THE 16 ROLES</span>
          <h2>Choose Your Allegiance</h2>
        </div>

        <div className="home3d-factions">
          <div className="faction-monolith town">
            <span className="faction-tag">TOWN ALLIANCE · 9 ROLES</span>
            <h3>Civilians &amp; Protectors</h3>
            <p>
              Doctors shield, Elders break ties, Soldiers absorb lethal hits, and
              Psychics commune with the fallen.
            </p>
          </div>

          <div className="faction-monolith police">
            <span className="faction-tag">LAW &amp; ORDER · 3 ROLES</span>
            <h3>Police, Detective &amp; Vigilante</h3>
            <p>
              Investigate allegiances, stake out midnight visitors, or take justice
              into your own hands with a single shot.
            </p>
          </div>

          <div className="faction-monolith mafia">
            <span className="faction-tag">MAFIA SYNDICATE · 4 ROLES</span>
            <h3>Mafia, Spy, Hacker &amp; Necromancer</h3>
            <p>
              Coordinate eliminations, steal intel, jam player abilities, and channel
              the powers of the dead.
            </p>
          </div>
        </div>

        <div className="home3d-center-action">
          <button
            type="button"
            className="home3d-ghost-btn"
            onClick={() => {
              triggerHaptic("tap");
              onOpenRoles();
            }}
          >
            Inspect All 16 3D Role Dossiers →
          </button>
        </div>
      </section>

      {/* ACT IV: Top-Down Launch Finale */}
      <section id="act-4" className="home3d-section home3d-act-4">
        <div className="home3d-finale-card">
          <span className="home3d-eyebrow">ACT IV · NIGHTFALL AWAITS</span>
          <h2>Ready to Gather the Town?</h2>
          <p>
            4 or more players. One device. Zero internet required.
          </p>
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
        </div>
      </section>

      <footer className="home3d-footer">
        <span>MAFIA. © 2026</span>
        <span>3D NOIR EDITION · MIT LICENSED</span>
      </footer>
    </main>
  );
}

export default Home3D;
