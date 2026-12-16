import { triggerHaptic } from "../../utils/haptics";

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
            ? "⚠️ MAFIA: This player is on the Mafia team."
            : "✅ NOT MAFIA: This player is not on the Mafia team."
        ) : (
          "Information recorded."
        )}
      </div>

      <p>
        Remember this result, then hide the screen before passing the device.
      </p>

      <button
        className="game-primary"
        onClick={() => {
          triggerHaptic("tap");
          onContinue();
        }}
      >
        Hide Result &amp; Continue
      </button>
    </section>
  );
}
