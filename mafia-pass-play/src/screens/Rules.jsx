import { useState } from "react";
import "./Rules.css";
import { roleRegistry } from "../game/registry/RoleRegistry";
import { ROLE_ASSETS } from "../game/roleAssets";

const rules = [
  {
    icon: "🔇",
    title: "Silence during the night",
    description:
      "Do not speak, make noises, or give hints while it is nighttime."
  },
  {
    icon: "🤫",
    title: "Keep your role secret",
    description:
      "Never reveal your role or let another player see your private information."
  },
  {
    icon: "📱",
    title: "Respect the handoff",
    description:
      "Pass the device only when instructed. The next player must not look at the previous player's screen."
  },
  {
    icon: "💬",
    title: "Speak only during the day",
    description:
      "Discussion, accusations, and defense are allowed during the day. Nighttime is strictly silent."
  },
  {
    icon: "👻",
    title: "Eliminated players are spectators",
    description:
      "Once eliminated, you cannot participate in discussions, voting, or night actions."
  },
  {
    icon: "🛡️",
    title: "No peeking or cheating",
    description:
      "Do not look at another player's actions, interfere with their choices, or deliberately reveal private information."
  }
];

const CATEGORIES = [
  { id: "civilian", title: "Civilian Roles (Town)" },
  { id: "police", title: "Police & Law Roles (Town)" },
  { id: "mafia", title: "Mafia Syndicate Roles" }
];

function Rules({ onContinue, onBack }) {
  const [activeTab, setActiveTab] = useState("rules"); // 'rules' | 'roles'

  return (
    <main className="rules-page">
      <div className="rules-container">
        <button className="rules-back" onClick={onBack}>
          ← Back
        </button>

        <div className="rules-heading">
          <span className="rules-eyebrow">BEFORE THE GAME</span>
          <h1>Know the rules.</h1>
          <p>
            Learn the core guidelines and discover all 16 roles in the game.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="rules-tabs">
          <button
            type="button"
            className={activeTab === "rules" ? "rules-tab active" : "rules-tab"}
            onClick={() => setActiveTab("rules")}
          >
            📋 Code of Conduct
          </button>
          <button
            type="button"
            className={activeTab === "roles" ? "rules-tab active" : "rules-tab"}
            onClick={() => setActiveTab("roles")}
          >
            🎭 Roles Codex ({roleRegistry.getAll().length})
          </button>
        </div>

        {activeTab === "rules" ? (
          <div className="rules-list">
            {rules.map((rule, index) => (
              <article className="rule-card" key={rule.title}>
                <div className="rule-icon">{rule.icon}</div>

                <div className="rule-content">
                  <span className="rule-number">
                    RULE {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{rule.title}</h3>
                  <p>{rule.description}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="roles-codex">
            {CATEGORIES.map(cat => {
              const categoryRoles = roleRegistry.getAll().filter(r => r.category === cat.id);
              return (
                <div key={cat.id} className="codex-category">
                  <h2>{cat.title}</h2>
                  <div className="codex-grid">
                    {categoryRoles.map(role => {
                      const icon = ROLE_ASSETS[role.id]?.symbol;
                      return (
                        <div key={role.id} className={`codex-card ${role.team}`}>
                          <div className="codex-icon">
                            {icon ? (
                              <img src={icon} alt={role.name} />
                            ) : (
                              <span>{role.icon}</span>
                            )}
                          </div>
                          <div className="codex-info">
                            <strong>{role.name}</strong>
                            <p>{role.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="rules-footer">
          <p>Make sure everyone has reviewed the rules and roles.</p>
          <button className="rules-continue" onClick={onContinue}>
            Everyone is ready →
          </button>
        </div>
      </div>
    </main>
  );
}

export default Rules;
