/**
 * @file VoteResolutionService.js
 * @description Domain service encapsulating daytime voting calculations, tie-breaks, and immunity rules.
 */

import { Player } from "../models/Player.js";
import { Vote } from "../models/Vote.js";

export class VoteResolutionService {
  /**
   * Resolves a voting session.
   * @param {Player[]|Object[]} rawPlayers
   * @param {Vote[]|Object[]} rawVotes
   * @returns {Object} Result with updated players, eliminated player, and special immunity details.
   */
  resolve(rawPlayers, rawVotes) {
    const players = rawPlayers.map(p => Player.from(p));
    const votes = rawVotes.map(v => Vote.from(v));
    const seenVoters = new Set();

    // 1. Filter valid ballots (must be alive, no duplicate ballots, no self-voting)
    const validVotes = votes.filter(vote => {
      if (!vote?.playerId || seenVoters.has(vote.playerId)) return false;

      const voter = players.find(p => p.id === vote.playerId);
      if (!voter?.alive) return false;

      // Abstentions are valid
      if (vote.isAbstention()) {
        seenVoters.add(vote.playerId);
        return true;
      }

      const target = players.find(p => p.id === vote.targetId);
      if (!target?.alive || target.id === voter.id) {
        return false;
      }

      seenVoters.add(vote.playerId);
      return true;
    });

    // 2. Count votes
    const counts = {};
    validVotes.forEach(vote => {
      if (vote.targetId) {
        counts[vote.targetId] = (counts[vote.targetId] || 0) + 1;
      }
    });

    const entries = Object.entries(counts);
    let candidateId = null;
    let tieBreakerUsed = false;
    let specialImmunity = null;

    if (entries.length > 0) {
      const highest = Math.max(...entries.map(([, count]) => count));
      const winners = entries.filter(([, count]) => count === highest);

      if (winners.length === 1) {
        candidateId = winners[0][0];
      } else {
        // Tie detected: Apply Elder tie-breaker
        // "if a vote ends in a tie, whoever elder voted for is lynched"
        const topCandidateIds = winners.map(([id]) => id);
        const aliveElder = players.find(p => p.alive && p.roleId === "elder");

        if (aliveElder) {
          const elderVote = validVotes.find(v => v.playerId === aliveElder.id);
          if (elderVote?.targetId && topCandidateIds.includes(elderVote.targetId)) {
            candidateId = elderVote.targetId;
            tieBreakerUsed = true;
          }
        }
      }
    }

    // 3. Evaluate Immunity
    let eliminatedId = candidateId;

    if (candidateId) {
      const candidate = players.find(p => p.id === candidateId);
      if (candidate) {
        if (candidate.roleId === "politician") {
          specialImmunity = {
            type: "politician",
            player: candidate.toPlainObject(),
            message: `🏛️ Diplomatic Immunity! The town voted to lynch ${candidate.name}, but as a Politician they cannot be lynched!`
          };
          eliminatedId = null;
        } else if (candidate.perjuryProtected) {
          specialImmunity = {
            type: "perjury",
            player: candidate.toPlainObject(),
            message: `⚖️ Judicial Perjury! The Judge's decree protects ${candidate.name} from being lynched today!`
          };
          eliminatedId = null;
        }
      }
    }

    // 4. Update player states and reset one-session perjury status
    const updatedPlayers = players.map(player => {
      const cloned = player.clone();
      if (cloned.id === eliminatedId) {
        cloned.eliminate();
      }
      cloned.setPerjuryProtected(false);
      return cloned;
    });

    const eliminated = updatedPlayers.find(p => p.id === eliminatedId) ?? null;

    return {
      players: updatedPlayers.map(p => p.toPlainObject()),
      eliminated: eliminated ? eliminated.toPlainObject() : null,
      votes: validVotes.map(v => v.toPlainObject()),
      tieBreakerUsed,
      specialImmunity
    };
  }
}

export const voteResolutionService = new VoteResolutionService();
