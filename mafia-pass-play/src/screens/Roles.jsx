import { useState } from "react";
import "./Roles.css";
import { roleRegistry } from "../game/registry/RoleRegistry";
import { ROLE_ASSETS } from "../game/roleAssets";
import { triggerHaptic } from "../utils/haptics";

const CATEGORIES = [
  { id: "all", label: "All Roles (16)" },
  { id: "civilian", label: "Civilian (9)" },
  { id: "police", label: "Police & Law (3)" },
  { id: "mafia", label: "Mafia (4)" }
];

function Roles({ onBack, onStart }) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const allRoles = roleRegistry.getAll();

  const visibleRoles =
    selectedCategory === "all"
      ? allRoles
      : allRoles.filter(role => role.category === selectedCategory);

  return (
    <main className="roles-page">
      <div className="roles-container">
        <div className="roles-topbar">
          <button
            className="roles-back"
            onClick={() => {
              triggerHaptic("tap");
              onBack();
            }}
          >
            ← Back to Home
          </button>

          {onStart && (
            <button
              className="roles-start-mini"
              onClick={() => {
                triggerHaptic("confirm");
                onStart();
              }}
            >
              Start Game →
            </button>
          )}
        </div>

        <div className="roles-heading">
          <span className="roles-eyebrow">ROLE DIRECTORY</span>
          <h1>All 16 Game Roles</h1>
          <p>
            Review each role&apos;s team, category, and night or passive ability.
          </p>
        </div>

        <div className="roles-filter-tabs">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              type="button"
              className={
                selectedCategory === cat.id
                  ? "roles-filter-tab active"
                  : "roles-filter-tab"
              }
              onClick={() => {
                triggerHaptic("select");
                setSelectedCategory(cat.id);
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="roles-card-grid">
          {visibleRoles.map(role => {
            const symbol = ROLE_ASSETS[role.id]?.symbol;
            return (
              <article key={role.id} className={`role-info-card ${role.team}`}>
                <div className="role-info-header">
                  <div className={`role-info-icon ${role.team}`}>
                    {symbol ? (
                      <img src={symbol} alt={role.name} />
                    ) : (
                      <span>{role.icon}</span>
                    )}
                  </div>

                  <div className="role-info-titles">
                    <h2>{role.name}</h2>
                    <div className="role-info-badges">
                      <span className={`team-tag ${role.team}`}>
                        {role.team === "mafia" ? "Mafia" : "Town"}
                      </span>
                      <span className="category-tag">
                        {role.category === "police"
                          ? "Police & Law"
                          : role.category === "mafia"
                          ? "Mafia"
                          : "Civilian"}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="role-info-desc">{role.description}</p>

                <div className="role-info-ability">
                  <span>{role.action ? "NIGHT ABILITY" : "PASSIVE"}</span>
                  <p>
                    {role.action
                      ? role.action.description
                      : "Active automatically without a night target."}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default Roles;
