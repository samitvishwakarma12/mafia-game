import { triggerHaptic } from "../../utils/haptics";

export default function VoteSummary({
  voteResult,
  aliveCount,
  onNextRound
}) {
  const eliminated = voteResult?.eliminated;
  const immunity = voteResult?.specialImmunity;
  const tieBreakerUsed = voteResult?.tieBreakerUsed;

  return (
    <section className="game-layout daytime-layout">
      <span className="game-eyebrow daytime-eyebrow">
        ⚖️ VOTE RESULT
      </span>

      <h1 className="daytime-heading">
        Voting Complete
      </h1>

      {eliminated ? (
        <div className="elimination-list">
          <div className="elimination-item daytime-elimination">
            <h2>🔨 {eliminated.name}</h2>
            <p>
              Eliminated by town vote.
            </p>
            {tieBreakerUsed && (
              <div className="elder-break-banner">
                📜 <strong>Tie-Breaker:</strong> The vote was tied, so the Elder&apos;s vote decided the elimination.
              </div>
            )}
            <strong>{aliveCount} players remaining</strong>
          </div>
        </div>
      ) : immunity ? (
        <div className="no-elimination daytime-box immunity-box">
          <p>{immunity.message}</p>
          <strong>No one was eliminated today.</strong>
        </div>
      ) : (
        <div className="no-elimination daytime-box">
          ⚖️ The vote ended in a tie with no Elder tie-breaker. No one was eliminated.
        </div>
      )}

      <button
        className="game-primary daytime-btn"
        onClick={() => {
          triggerHaptic("tap");
          onNextRound();
        }}
      >
        Advance to Next Night 🌙
      </button>
    </section>
  );
}
