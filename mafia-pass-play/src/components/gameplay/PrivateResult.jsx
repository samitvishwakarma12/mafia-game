export default function PrivateResult({ result, onContinue }) {
  if (!result) return null;

  const isDanger = result.isMafia || result.title?.includes("COMPROMISED") || result.type === "blocked";
  const isSafe = result.isMafia === false;

  return (
    <section className="private-result">
      <span className="game-eyebrow">
        {result.title ?? "🔍 CONFIDENTIAL INTELLIGENCE"}
      </span>

      {result.targetName && (
        <h1>Subject: {result.targetName}</h1>
      )}

      <div
        className={
          isDanger
            ? "investigation-answer danger"
            : isSafe
            ? "investigation-answer safe"
            : "investigation-answer info"
        }
      >
        {result.message ? (
          result.message
        ) : result.isMafia !== undefined ? (
          result.isMafia
            ? "⚠️ GUILTY: This player belongs to the Mafia team!"
            : "✅ INNOCENT: This player is clean. NOT Mafia."
        ) : (
          "Information recorded."
        )}
      </div>

      <p>
        Keep this secret in memory. Pass the device to the next player without revealing your screen.
      </p>

      <button className="game-primary" onClick={onContinue}>
        Got it, hide intelligence 👁️‍🗨️
      </button>
    </section>
  );
}
