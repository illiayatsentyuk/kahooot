import { PLAYER_LEADERBOARD_SIZE } from "./game.constants";
import type {
  AnswerResult,
  PlayerRecord,
  RankedPlayer,
  RoomPhase,
} from "./game.types";
import type { GameRoom } from "./game-room";

/**
 * Snapshots sent to clients. The host and each player get their own view so a
 * player never receives the correct answer before the question closes.
 */

export interface LeaderboardEntryView {
  id: string;
  name: string;
  colorIndex: number;
  place: number;
  totalScore: number;
  roundScore: number;
  /** Rank change since the previous question: positive moved up. */
  delta: number;
  correctCount: number;
}

export interface QuestionView {
  text: string;
  options: string[];
  timeLimit: number;
}

interface RoomViewBase {
  pin: string;
  phase: RoomPhase;
  title: string;
  className: string;
  questionNumber: number;
  questionCount: number;
  question: QuestionView | null;
  /** Revealed once the question closes. */
  correctIndex: number | null;
  /** Server epoch ms when the open question closes. */
  deadline: number | null;
  /** Server epoch ms when the snapshot was built, for client clock offset. */
  serverTime: number;
  answeredCount: number;
  playerCount: number;
}

export interface HostPlayerView {
  id: string;
  name: string;
  colorIndex: number;
  connected: boolean;
}

export interface HostView extends RoomViewBase {
  isJoinClosed: boolean;
  players: HostPlayerView[];
  /** Answer counts per option slot, sent once the question closes. */
  distribution: number[] | null;
  leaderboard: LeaderboardEntryView[];
}

export interface PlayerSelfView {
  id: string;
  firstName: string;
  lastName: string;
  className: string;
  colorIndex: number;
  score: number;
  correctCount: number;
  streak: number;
  brokenStreak: boolean;
  roundScore: number;
  lastResult: AnswerResult | null;
  selectedIndex: number | null;
  place: number;
  previousPlace: number;
  /** Points between the player and the next place up; 0 when leading. */
  pointsToNextPlace: number;
}

export interface PlayerView extends RoomViewBase {
  me: PlayerSelfView;
  leaderboard: LeaderboardEntryView[];
}

function fullName(player: PlayerRecord): string {
  return `${player.firstName} ${player.lastName}`.trim();
}

function isRevealed(phase: RoomPhase): boolean {
  return phase === "results" || phase === "final";
}

function toLeaderboardEntry({
  player,
  place,
}: RankedPlayer): LeaderboardEntryView {
  return {
    id: player.id,
    name: fullName(player),
    colorIndex: player.colorIndex,
    place,
    totalScore: player.score,
    roundScore: player.roundScore,
    delta: player.previousPlace ? player.previousPlace - place : 0,
    correctCount: player.correctCount,
  };
}

function buildBase(room: GameRoom, now: number): RoomViewBase {
  const question = room.currentQuestion;
  const showsQuestion = room.phase === "question" || room.phase === "results";
  return {
    pin: room.pin,
    phase: room.phase,
    title: room.title,
    className: room.className,
    questionNumber: room.questionIndex + 1,
    questionCount: room.questions.length,
    question:
      question && showsQuestion
        ? {
            text: question.text,
            options: [...question.options],
            timeLimit: question.timeLimit,
          }
        : null,
    correctIndex:
      question && isRevealed(room.phase) ? question.correctIndex : null,
    deadline: room.phase === "question" ? room.deadline : null,
    serverTime: now,
    answeredCount: room.answeredCount,
    playerCount: room.playerList.length,
  };
}

export function toHostView(room: GameRoom, now: number): HostView {
  const revealed = isRevealed(room.phase);
  return {
    ...buildBase(room, now),
    isJoinClosed: room.isJoinClosed,
    players: room.playerList.map((player) => ({
      id: player.id,
      name: fullName(player),
      colorIndex: player.colorIndex,
      connected: player.connected,
    })),
    distribution: room.phase === "results" ? room.distribution() : null,
    leaderboard: revealed ? room.ranking().map(toLeaderboardEntry) : [],
  };
}

export function toPlayerView(
  room: GameRoom,
  player: PlayerRecord,
  now: number,
): PlayerView {
  const ranking = room.ranking();
  const ownIndex = ranking.findIndex((entry) => entry.player.id === player.id);
  const own = ranking[ownIndex];
  const above = ownIndex > 0 ? ranking[ownIndex - 1] : undefined;
  const revealed = isRevealed(room.phase);

  const top = ranking.slice(0, PLAYER_LEADERBOARD_SIZE);
  const leaderboardEntries = own && !top.includes(own) ? [...top, own] : top;

  return {
    ...buildBase(room, now),
    me: {
      id: player.id,
      firstName: player.firstName,
      lastName: player.lastName,
      className: player.className,
      colorIndex: player.colorIndex,
      score: player.score,
      correctCount: player.correctCount,
      streak: player.streak,
      brokenStreak: player.brokenStreak,
      roundScore: revealed ? player.roundScore : 0,
      lastResult: revealed ? player.lastResult : null,
      selectedIndex: room.getAnswer(player.id)?.optionIndex ?? null,
      place: own?.place ?? 0,
      previousPlace: player.previousPlace,
      pointsToNextPlace: above ? above.player.score - player.score : 0,
    },
    leaderboard: revealed ? leaderboardEntries.map(toLeaderboardEntry) : [],
  };
}
