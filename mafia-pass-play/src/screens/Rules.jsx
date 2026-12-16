import "./Rules.css";

const rules = [
  {
    icon: "📱",
    title: "Pass the device privately",
    description:
      "Only the named player may look at the screen during role reveals, night actions, and voting."
  },
  {
    icon: "🌙",
    title: "Night phase is silent",
    description:
      "Players take turns in secret to use their night abilities. Do not speak or give hints."
  },
  {
    icon: "💬",
    title: "Daytime discussion",
    description:
      "After the night report is announced, alive players discuss clues and accusations openly."
  },
  {
    icon: "🗳️",
    title: "Secret town voting",
    description:
      "Each alive player casts one private vote (or abstains). The player with the most votes is eliminated unless protected by a role ability."
  },
  {
    icon: "👻",
    title: "Eliminated players",
    description:
      "Eliminated players cannot speak, vote, or take night actions unless revived by the Psychic."
  },
  {
    icon: "🏆",
    title: "Win conditions",
    description:
      "Town wins when all Mafia players are eliminated. Mafia wins when Mafia players equal or outnumber Town players."
  }
];

function Rules({ onContinue, onBack, onOpenRoles }) {
  return (
    <main className="rules-page">
      <div className="rules-container">
        <div className="rules-topbar">
          <button className="rules-back" onClick={onBack}>
            ← Back
          </button>

          {onOpenRoles && (
            <button type="button" className="rules-roles-link" onClick={onOpenRoles}>
              Explore 16 Roles →
            </button>
          )}
        </div>

        <div className="rules-heading">
          <span className="rules-eyebrow">GAME RULES</span>
          <h1>How to play.</h1>
          <p>
            Core rules for night actions, daytime discussion, voting, and winning.
          </p>
        </div>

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

        {onContinue && (
          <div className="rules-footer">
            <p>Confirm everyone has read the rules before revealing roles.</p>
            <button className="rules-continue" onClick={onContinue}>
              Continue to Role Reveal →
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default Rules;
