import { useState } from "react";
import "./Changelog.css";
import { CHANGELOG_ENTRIES } from "../data/changelogData";
import { triggerHaptic } from "../utils/haptics";

const FILTERS = [
  { id: "all", label: "All Releases" },
  { id: "features", label: "Features" },
  { id: "architecture", label: "Architecture" },
  { id: "fixes", label: "Fixes" },
  { id: "docs", label: "Docs" }
];

function Changelog({ onBack, onStartGame }) {
  const [filter, setFilter] = useState("all");

  const visibleEntries =
    filter === "all"
      ? CHANGELOG_ENTRIES
      : CHANGELOG_ENTRIES.filter((entry) => entry.category === filter);

  return (
    <main className="changelog-page">
      <div className="changelog-shell">
        <div className="changelog-topbar">
          <button
            type="button"
            className="changelog-back-btn"
            onClick={() => {
              triggerHaptic("tap");
              onBack();
            }}
          >
            ← Back to Home
          </button>

          {onStartGame && (
            <button
              type="button"
              className="changelog-start-btn"
              onClick={() => {
                triggerHaptic("confirm");
                onStartGame();
              }}
            >
              Start Game →
            </button>
          )}
        </div>

        <header className="changelog-heading">
          <span className="changelog-eyebrow">RELEASE HISTORY</span>
          <h1>Changelog</h1>
          <p>
            Every milestone from the initial Pass &amp; Play release to the latest 3D,
            Profile, Music, and Tactical HUD updates.
          </p>
        </header>

        <div className="changelog-filters" role="tablist" aria-label="Filter changelog">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`changelog-filter-pill ${filter === f.id ? "is-active" : ""}`}
              onClick={() => {
                triggerHaptic("select");
                setFilter(f.id);
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="changelog-timeline">
          {visibleEntries.map((entry) => (
            <article key={entry.version} className={`changelog-card cat-${entry.category}`}>
              <div className="changelog-card-meta">
                <span className="changelog-version">v{entry.version}</span>
                <span className="changelog-date">{entry.date}</span>
                <span className={`changelog-cat-badge cat-${entry.category}`}>
                  {entry.category}
                </span>
              </div>

              <h2>{entry.title}</h2>
              <p className="changelog-summary">{entry.summary}</p>

              <ul className="changelog-bullets">
                {entry.changes.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>

              <div className="changelog-commits">
                {entry.commits.map((hash) => (
                  <code key={hash}>{hash}</code>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export default Changelog;
