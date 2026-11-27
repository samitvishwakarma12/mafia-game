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
        ⚖️ TOWN JUDGMENT
      </span>

      <h1 className="daytime-heading">
        The votes have been tallied.
      </h1>

      {eliminated ? (
        <div className="elimination-list">
          <div className="elimination-item daytime-elimination">
            <h2>🔨 {eliminated.name}</h2>
            <p>
              Has been voted out and lynched by majority town decision.
            </p>
            {tieBreakerUsed && (
              <div className="elder-break-banner">
                📜 <strong>Elder's Decree:</strong> The vote was tied, but the Elder's vote broke the deadlock!
              </div>
            )}
            <strong>{aliveCount} Players remaining</strong>
          </div>
        </div>
      ) : immunity ? (
        <div className="no-elimination daytime-box immunity-box">
          <p>{immunity.message}</p>
          <strong>No one was eliminated today!</strong>
        </div>
      ) : (
        <div className="no-elimination daytime-box">
          ⚖️ The vote ended in a tie with no Elder tie-breaker. No one was lynched today!
        </div>
      )}

      <button className="game-primary daytime-btn" onClick={onNextRound}>
        Advance to Next Night 🌙
      </button>
    </section>
  );
}
