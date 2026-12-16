import { useEffect, useMemo, useState } from "react";
import "./Game.css";
import "./GameDesktop.css";
import "./GameMobile.css";
import { useGameController } from "../hooks/useGameController";
import { usePreferences } from "../hooks/usePreferences";
import { playMusicTheme } from "../utils/music";
import { triggerHaptic } from "../utils/haptics";

import GameHeader from "../components/common/GameHeader";
import {
  ChroniclePanel,
  PhaseTimeline,
  RosterPanel
} from "../components/gameplay/GameHudPanels";
import ActionHandoff from "../components/gameplay/ActionHandoff";
import NightAction from "../components/gameplay/NightAction";
import PrivateResult from "../components/gameplay/PrivateResult";
import NightSummary from "../components/gameplay/NightSummary";
import Discussion from "../components/gameplay/Discussion";
import VoteHandoff from "../components/gameplay/VoteHandoff";
import Voting from "../components/gameplay/Voting";
import VoteSummary from "../components/gameplay/VoteSummary";
import GameOver from "../components/gameplay/GameOver";

function Game({ settings: _settings, initialPlayers, onBack }) {
  const safeInitialPlayers = Array.isArray(initialPlayers) ? initialPlayers : [];
  const game = useGameController(safeInitialPlayers);
  const { hudStyle } = usePreferences();
  const [mobileHudTab, setMobileHudTab] = useState("stage");

  const isDaytimePhase = [
    "night-summary",
    "discussion",
    "vote-handoff",
    "vote",
    "vote-summary",
    "game-over"
  ].includes(game.phase);

  useEffect(() => {
    if (game.phase === "game-over") {
      playMusicTheme(game.winner === "town" ? "win-town" : "win-mafia");
    } else if (isDaytimePhase) {
      playMusicTheme("day");
    } else {
      playMusicTheme("night");
    }
  }, [game.phase, game.winner, isDaytimePhase]);

  const canQuickSelect =
    game.phase === "action"
      ? "action"
      : game.phase === "vote"
      ? "vote"
      : false;

  const eligibleIds = useMemo(() => {
    if (game.phase === "action") {
      return new Set(game.eligibleTargets.map((p) => p.id));
    }
    if (game.phase === "vote") {
      return new Set(
        game.alivePlayers
          .filter((p) => p.id !== game.currentVoter?.id)
          .map((p) => p.id)
      );
    }
    return new Set();
  }, [game.phase, game.eligibleTargets, game.alivePlayers, game.currentVoter]);

  const handleQuickSelect = (targetId) => {
    if (game.phase === "action") {
      game.setSelectedTarget(targetId);
      game.setActionAbstained(false);
    } else if (game.phase === "vote") {
      game.setSelectedTarget(targetId);
    }
  };

  const turnProgress = useMemo(() => {
    if (game.phase === "action-handoff" || game.phase === "action" || game.phase === "private-result") {
      return {
        label: "Night Turn",
        current: game.safeTurnIndex + 1,
        total: game.alivePlayers.length
      };
    }
    if (game.phase === "vote-handoff" || game.phase === "vote") {
      return {
        label: "Ballot Turn",
        current: game.safeVoteIndex + 1,
        total: game.alivePlayers.length
      };
    }
    return null;
  }, [game.phase, game.safeTurnIndex, game.safeVoteIndex, game.alivePlayers.length]);

  let phaseContent = null;

  switch (game.phase) {
    case "action-handoff":
      phaseContent = (
        <ActionHandoff
          player={game.currentActionPlayer}
          turnIndex={game.safeTurnIndex}
          playerCount={game.alivePlayers.length}
          onReveal={game.revealAction}
        />
      );
      break;

    case "action":
      phaseContent = (
        <NightAction
          player={game.currentActionPlayer}
          role={game.currentRole}
          players={game.players}
          eligibleTargets={game.eligibleTargets}
          selectedTarget={game.selectedTarget}
          setSelectedTarget={game.setSelectedTarget}
          actionAbstained={game.actionAbstained}
          setActionAbstained={game.setActionAbstained}
          psychicSubType={game.psychicSubType}
          setPsychicSubType={game.setPsychicSubType}
          necroSubTargetId={game.necroSubTargetId}
          setNecroSubTargetId={game.setNecroSubTargetId}
          knownSpyIntel={game.knownSpyIntel}
          detectiveReport={game.detectiveReports?.[game.currentActionPlayer?.id]}
          error={game.error}
          onSubmit={game.submitAction}
        />
      );
      break;

    case "private-result":
      phaseContent = (
        <PrivateResult
          result={game.currentPrivateResult}
          onContinue={game.finishPrivateResult}
        />
      );
      break;

    case "night-summary":
      phaseContent = (
        <NightSummary
          nightResult={game.nightResult}
          aliveCount={game.alivePlayers.length}
          onContinue={game.startDiscussionPhase}
        />
      );
      break;

    case "discussion":
      phaseContent = (
        <Discussion
          timeLeft={game.timeLeft}
          timerActive={game.timerActive}
          onToggleTimer={game.toggleTimer}
          onAddTime={game.addTimerTime}
          onBeginVoting={game.beginVoting}
        />
      );
      break;

    case "vote-handoff":
      phaseContent = (
        <VoteHandoff
          voter={game.currentVoter}
          voteIndex={game.safeVoteIndex}
          playerCount={game.alivePlayers.length}
          onReveal={game.revealVote}
        />
      );
      break;

    case "vote":
      phaseContent = (
        <Voting
          alivePlayers={game.alivePlayers}
          voter={game.currentVoter}
          selectedTarget={game.selectedTarget}
          setSelectedTarget={game.setSelectedTarget}
          onDayHack={game.hackPlayerInDaytime}
          dayHackedTargetId={game.dayHackedTargetId}
          error={game.error}
          onSubmit={game.submitVote}
        />
      );
      break;

    case "vote-summary":
      phaseContent = (
        <VoteSummary
          voteResult={game.voteResult}
          aliveCount={game.alivePlayers.length}
          onNextRound={game.nextRound}
        />
      );
      break;

    case "game-over":
      phaseContent = (
        <GameOver
          winner={game.winner}
          players={game.players}
          onBack={onBack}
        />
      );
      break;

    default:
      phaseContent = null;
  }

  return (
    <main className={`game-page ${isDaytimePhase ? "daytime-page-bg" : ""} hud-mode-${hudStyle}`}>
      <GameHeader
        isDaytimePhase={isDaytimePhase}
        phase={game.phase}
        round={game.round}
        aliveCount={game.alivePlayers.length}
        totalCount={game.players.length}
        hudStyle={hudStyle}
        onBack={onBack}
      />

      {hudStyle === "simple" ? (
        <div className="game-container">
          <div key={game.phase} className="game-phase-screen">
            {phaseContent}
          </div>
        </div>
      ) : (
        <div className="hud-shell">
          <PhaseTimeline phase={game.phase} />

          <div className="hud-mobile-switcher" role="tablist" aria-label="HUD View">
            {[
              { id: "stage", label: "Active Turn" },
              { id: "roster", label: `Roster (${game.alivePlayers.length})` },
              { id: "chronicle", label: `Chronicle (${game.chronicle.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mobileHudTab === tab.id}
                className={`hud-mobile-tab ${mobileHudTab === tab.id ? "active" : ""}`}
                onClick={() => {
                  triggerHaptic("tap");
                  setMobileHudTab(tab.id);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className={`hud-grid mobile-tab-${mobileHudTab}`}>
            <div className="hud-col-left">
              <RosterPanel
                players={game.players}
                canQuickSelect={canQuickSelect}
                eligibleIds={eligibleIds}
                selectedTarget={game.selectedTarget}
                currentActorId={
                  game.phase === "action"
                    ? game.currentActionPlayer?.id
                    : game.phase === "vote"
                    ? game.currentVoter?.id
                    : null
                }
                onQuickSelect={handleQuickSelect}
              />
            </div>

            <section className="hud-col-center">
              <div key={game.phase} className="game-phase-screen">
                {phaseContent}
              </div>
            </section>

            <div className="hud-col-right">
              <ChroniclePanel
                chronicle={game.chronicle}
                phase={game.phase}
                round={game.round}
                turnProgress={turnProgress}
                timeLeft={game.timeLeft}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Game;
