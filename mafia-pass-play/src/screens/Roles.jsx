import { useState } from "react";
import "./Roles.css";
import { roleRegistry } from "../game/registry/RoleRegistry";
import { ROLE_ASSETS } from "../game/roleAssets";
import { triggerHaptic } from "../utils/haptics";
import TiltRoleCard from "../components/home/TiltRoleCard";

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
          <span className="roles-eyebrow">INTERACTIVE 3D DOSSIER</span>
          <h1>All 16 Game Roles</h1>
          <p>
            Move your pointer to tilt each 3D card, or tap any card to flip and
            inspect its secret night or passive ability.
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

        <div className="roles-dossier-grid">
          {visibleRoles.map(role => {
            const assets = ROLE_ASSETS[role.id];
            const categoryLabel =
              role.category === "police"
                ? "Police & Law"
                : role.category === "mafia"
                ? "Mafia"
                : "Civilian";

            return (
              <TiltRoleCard
                key={role.id}
                role={role}
                portrait={assets?.personified}
                symbol={assets?.symbol}
                teamLabel={role.team === "mafia" ? "Mafia" : "Town"}
                categoryLabel={categoryLabel}
              />
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default Roles;
